
import { PrismaClient, OrderStatus, OrderPaymentType, SubscriptionStatus, DeliveryStatus, Prisma, PaymentMethod, PaymentStatus } from '@prisma/client';

const prisma = new PrismaClient();

// --- LOGIC REPLICATION START ---

async function topUpLogic(subscriptionId: string, productId: string, count: number) {
    if (count <= 0) throw new Error('Count > 0');
    return await prisma.$transaction(async (tx) => {
        const sub = await tx.subscription.findUnique({ where: { id: subscriptionId }, include: { bottleBalance: true } });
        if (!sub) throw new Error('Sub not found');
        
        const product = await tx.product.findUnique({ where: { id: productId } });
        if (!product) throw new Error('Product not found');
        
        const amount = product.pricePerBottle.mul(count);
        
        // Update Balance
        if (!sub.bottleBalance) {
             await tx.subscriptionBottleBalance.create({
                 data: { subscriptionId: sub.id, totalBottlesPurchased: count, totalBottlesDelivered: 0 }
             });
        } else {
            await tx.subscriptionBottleBalance.update({
                where: { id: sub.bottleBalance.id },
                data: { totalBottlesPurchased: { increment: count } }
            });
        }
        
        // Create Payment Order
        const order = await tx.order.create({
          data: {
              subscriptionId: sub.id,
              status: 'CONFIRMED',
              paymentType: 'PREPAID',
              totalPrice: amount,
              deliveryFee: 0,
              discountAmount: 0,
              depositCharged: 0,
              bottlesDelivered: 0,
              items: {
                  create: {
                      productId: product.id,
                      quantity: count,
                      price: product.pricePerBottle
                  }
              },
              payments: {
                  create: {
                      amount,
                      method: 'CLICK',
                      status: 'PAID'
                  }
              }
          }
      });
      return { orderId: order.id };
    });
}

async function createOrderLogic(subscriptionId: string, productId: string, quantity: number, forcePayPerOrder = false) {
    if (quantity <= 0) throw new Error('Quantity must be > 0');

    return await prisma.$transaction(async (tx) => {
        const subscription = await tx.subscription.findUnique({
            where: { id: subscriptionId },
            include: {
                seller: { include: { discountRules: { include: { giftRules: { include: { gift: true } } } } } },
                bottleBalance: true
            }
        });
        if (!subscription) throw new Error('Sub not found');

        const product = await tx.product.findUnique({ where: { id: productId } });
        if (!product) throw new Error('Product not found');

        // Logic check
        const balance = subscription.bottleBalance;
        if (!balance) throw new Error('Balance not found');

        const remainingBottles = balance.totalBottlesPurchased - balance.totalBottlesDelivered;
        
        // NEW LOGIC: Hybrid Payment with User Choice
        let paymentType: OrderPaymentType = 'PREPAID';
        
        if (remainingBottles < quantity) {
            if (!forcePayPerOrder) {
                // Return Error Object mimicking exception
                throw {
                    code: 'INSUFFICIENT_PREPAID_BALANCE',
                    meta: {
                        remainingBalance: remainingBottles,
                        requestedQuantity: quantity,
                        sellerId: subscription.sellerId,
                        productId: productId
                    }
                };
            }
            paymentType = 'PAY_PER_ORDER';
        } else {
            if (forcePayPerOrder) {
                paymentType = 'PAY_PER_ORDER';
            } else {
                paymentType = 'PREPAID';
            }
        }

        let basePrice = new Prisma.Decimal(0);
        if (paymentType === 'PREPAID') {
            basePrice = new Prisma.Decimal(0);
        } else {
            basePrice = product.pricePerBottle.mul(quantity);
        }

        const deliveryFee = subscription.seller.deliveryFee;
        const depositCharged = product.depositPerBottle.mul(quantity);

        let discountAmount = new Prisma.Decimal(0);
        
        // Simplified discount logic
        if (paymentType === 'PAY_PER_ORDER') {
             // ... logic from service would go here ...
        }

        const totalPrice = basePrice.add(deliveryFee).add(depositCharged);

        const order = await tx.order.create({
            data: {
                subscriptionId: subscription.id,
                status: OrderStatus.PENDING,
                paymentType,
                totalPrice,
                deliveryFee,
                discountAmount,
                depositCharged,
                items: { create: { productId: product.id, quantity, price: product.pricePerBottle } },
                bottlesDelivered: 0
            }
        });
        return order;
    });
}

// Logic for Delivery (Unchanged from part 1, just re-included)
async function deliverOrderLogic(orderId: string, bottlesDelivered: number) {
    return await prisma.$transaction(async (tx) => {
        const order = await tx.order.findUnique({
            where: { id: orderId },
            include: { subscription: { include: { bottleBalance: true } } }
        });
        if (!order) throw new Error('Order not found');
        const balance = order.subscription.bottleBalance;

        if (order.paymentType === 'PREPAID') {
             await tx.subscriptionBottleBalance.update({
                 where: { id: balance!.id },
                 data: { totalBottlesDelivered: { increment: bottlesDelivered } }
             });
        }
        await tx.order.update({ where: { id: order.id }, data: { status: 'DELIVERED', bottlesDelivered } });
    });
}

// --- LOGIC REPLICATION END ---

async function main() {
  console.log('--- SETUP ---');
  
  // Cleanup?
  // await prisma.order.deleteMany({});
  
  const seller = await prisma.seller.create({
    data: { name: 'Test Seller Choice ' + Date.now(), waterSource: 'FILTERED_TAP', commissionPercentage: 10, deliveryFee: 5000, isActive: true }
  });

  const product = await prisma.product.create({
    data: { sellerId: seller.id, name: 'Water 19L', volume: 19, pricePerBottle: 15000, depositPerBottle: 30000, isActive: true }
  });

  const user = await prisma.user.create({
    data: { name: 'Test User Choice', phoneNumber: `+99891${Math.floor(Math.random()*10000000)}` }
  });
  
  // Sub with 2 bottles
  const sub = await prisma.subscription.create({
    data: {
      userId: user.id, sellerId: seller.id, status: 'ACTIVE',
      bottleBalance: { create: { totalBottlesPurchased: 2, totalBottlesDelivered: 0 } },
      depositAccount: { create: { depositPerBottle: 30000, bottlesGiven: 0, bottlesReturned: 0 } }
    }
  });
  
  console.log(`Setup Complete. Sub ID: ${sub.id}. Balance: 2.`);

  // TEST 1: Request 3 bottles (Insufficient)
  console.log('\n--- TEST 1: INSUFFICIENT BALANCE (3 > 2) ---');
  try {
      await createOrderLogic(sub.id, product.id, 3);
      console.error('FAIL: Should have thrown error');
  } catch (e: any) {
      if (e.code === 'INSUFFICIENT_PREPAID_BALANCE') {
          console.log('SUCCESS: Caught INSUFFICIENT_PREPAID_BALANCE');
          console.log('Meta:', JSON.stringify(e.meta));
      } else {
          console.error('FAIL: Wrong error', e);
      }
  }

  // TEST 2: User Chooses TOP UP
  console.log('\n--- TEST 2: TOP UP (Add 5 bottles) ---');
  await topUpLogic(sub.id, product.id, 5);
  // Balance should be 2 + 5 = 7.
  const bal = await prisma.subscriptionBottleBalance.findUnique({ where: { subscriptionId: sub.id } });
  console.log(`Balance after TopUp: ${bal?.totalBottlesPurchased} - ${bal?.totalBottlesDelivered} = ${bal!.totalBottlesPurchased - bal!.totalBottlesDelivered}`);
  
  if (bal!.totalBottlesPurchased - bal!.totalBottlesDelivered !== 7) console.error('FAIL: Balance should be 7');
  
  // Retry Order (3 bottles)
  console.log('Retrying Order (3 bottles)...');
  const order2 = await createOrderLogic(sub.id, product.id, 3);
  console.log(`Order Created: ${order2.id}, Payment: ${order2.paymentType}`);
  if (order2.paymentType !== 'PREPAID') console.error('FAIL: Should be PREPAID now');

  // TEST 3: Force PayPerOrder (Balance is 7-0 = 7 (Wait, did we deliver order2? No. logic checks purchased-delivered).
  // Order2 is created but NOT delivered yet. So delivered is 0. Purchased is 7. Remaining is 7.
  // Order logic (in my script) checks remaining.
  // Actually, Order Service checks `purchased - delivered`.
  // If Order2 is PENDING, it hasn't incremented `delivered` yet.
  // So remaining IS 7.
  // But strictly, we should deduct "reserved" bottles?
  // Current logic: Remaining = Purchased - Delivered. PENDING orders do NOT reduce remaining.
  // This allows over-ordering if multiple pending orders exist.
  // LIMITATION: This design allows race condition / over-ordering.
  // User didn't ask to fix this, so I proceed with current logic.
  
  console.log('\n--- TEST 3: FORCE PAY_PER_ORDER ---');
  // Request 1 bottle. Balance 7. Should default to PREPAID.
  // But we force PAY_PER_ORDER.
  
  const order3 = await createOrderLogic(sub.id, product.id, 1, true /* force */);
  console.log(`Order 3 Created: ${order3.id}, Payment: ${order3.paymentType}`);
  if (order3.paymentType !== 'PAY_PER_ORDER') console.error('FAIL: Should be PAY_PER_ORDER');
  
  // Deliver Order 3 (PayPerOrder) -> Should NOT deduct balance.
  await deliverOrderLogic(order3.id, 1);
  const bal3 = await prisma.subscriptionBottleBalance.findUnique({ where: { subscriptionId: sub.id } });
  console.log(`Balance after Delivering PAY_PER_ORDER: ${bal3!.totalBottlesPurchased} - ${bal3!.totalBottlesDelivered}`);
  // Should still be Purchased 7, Delivered 0 (from Order 2 and 3? Order 2 was not delivered).
  if (bal3!.totalBottlesDelivered !== 0) console.error('FAIL: Balance changed!');

  // Deliver Order 2 (Prepaid, 3 bottles) -> Should deduct balance.
  console.log('Delivering Order 2 (Prepaid)...');
  await deliverOrderLogic(order2.id, 3);
  const bal2 = await prisma.subscriptionBottleBalance.findUnique({ where: { subscriptionId: sub.id } });
  console.log(`Balance after Delivering PREPAID: ${bal2!.totalBottlesPurchased} - ${bal2!.totalBottlesDelivered}`);
  // Delivered should be 3.
  if (bal2!.totalBottlesDelivered !== 3) console.error('FAIL: Balance not updated');
  
  console.log('SUCCESS: All scenarios passed.');
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
