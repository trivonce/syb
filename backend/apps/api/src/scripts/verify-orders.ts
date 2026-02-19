import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { OrdersService } from '../modules/orders/orders.service';
import { OrderConfirmationService } from '../modules/orders/order-confirmation.service';
import { DeliveryService } from '../modules/orders/delivery.service';
import { DepositSettlementService } from '../modules/subscriptions/deposit-settlement.service';
import { PrismaService } from '../infrastructure/database/prisma.service';
import { OrderStatus, SubscriptionStatus, PaymentMethod } from '@repo/database';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const ordersService = app.get(OrdersService);
  const confirmationService = app.get(OrderConfirmationService);
  const deliveryService = app.get(DeliveryService);
  const settlementService = app.get(DepositSettlementService);
  const prisma = app.get(PrismaService);

  console.log('🚀 Starting Verification...');

  try {
    // 1. Setup Data
    const seller = await prisma.seller.findFirst();
    if (!seller) throw new Error('No seller found');

    const product = await prisma.product.findFirst({ where: { sellerId: seller.id } });
    if (!product) throw new Error('No product found');

    const user = await prisma.user.findFirst();
    if (!user) throw new Error('No user found');

    let sub = await prisma.subscription.findFirst({
        where: { userId: user.id, sellerId: seller.id }
    });

    if (!sub) {
        sub = await prisma.subscription.create({
            data: {
                userId: user.id,
                sellerId: seller.id,
                status: SubscriptionStatus.ACTIVE,
            }
        });
    } else {
        await prisma.subscription.update({
            where: { id: sub.id },
            data: { status: SubscriptionStatus.ACTIVE }
        });
    }

    // Ensure adequate bottle balance
    await prisma.subscriptionBottleBalance.upsert({
        where: { subscriptionId: sub.id },
        update: { totalBottlesPurchased: 100, totalBottlesDelivered: 0 },
        create: { subscriptionId: sub.id, totalBottlesPurchased: 100, totalBottlesDelivered: 0 }
    });

    await prisma.depositAccount.upsert({
        where: { subscriptionId: sub.id },
        update: { depositPerBottle: 10000 },
        create: { subscriptionId: sub.id, depositPerBottle: 10000 }
    });

    // Create Discount Rule: 10% off if >= 2 bottles
    await prisma.discountRule.create({
        data: {
            sellerId: seller.id,
            minBottles: 2,
            discountPercentage: 10,
            isActive: true
        }
    });

    // 2. Test Success Case
    console.log('🧪 Testing Success Case...');
    const order = await ordersService.createOrder({
        subscriptionId: sub.id,
        productId: product.id,
        quantity: 2
    });
    console.log('✅ Order Created:', order.id);
    console.log('   Total Price:', order.totalPrice);
    console.log('   Total Price:', order.totalPrice);
    console.log('   Discount:', order.discountAmount);

    // 2.1 Test Confirmation
    console.log('🧪 Testing Confirmation...');
    
    // Fail: Wrong Amount
    try {
        await confirmationService.confirmOrder({
            orderId: order.id,
            paymentMethod: PaymentMethod.CASH,
            paidAmount: 999
        });
        console.error('❌ Failed to catch wrong amount error');
    } catch (e: any) {
         if (e.message.includes('does not match order total')) {
            console.log('✅ Correctly caught wrong amount error');
        } else {
            console.error('❌ Unexpected error:', e.message);
        }
    }

    // Success
    const confirmed = await confirmationService.confirmOrder({
        orderId: order.id,
        paymentMethod: PaymentMethod.CASH,
        paidAmount: order.totalPrice.toNumber()
    });
    console.log('✅ Order Confirmed. Status:', confirmed.status);

    // Fail: Already Confirmed
     try {
        await confirmationService.confirmOrder({
            orderId: order.id,
            paymentMethod: PaymentMethod.CASH,
            paidAmount: order.totalPrice.toNumber()
        });
        console.error('❌ Failed to catch double confirmation error');
    } catch (e: any) {
         if (e.message.includes('Order cannot be confirmed')) {
            console.log('✅ Correctly caught double confirmation error');
        } else {
            console.error('❌ Unexpected error:', e.message);
        }
    }

    // 2.2 Test Delivery
    console.log('🧪 Testing Delivery...');

    // Setup Agent
    let agent = await prisma.deliveryAgent.findFirst({ where: { sellerId: seller.id } });
    if (!agent) {
        agent = await prisma.deliveryAgent.create({
            data: {
                sellerId: seller.id,
                name: 'Test Driver',
                phone: '+998901234567'
            }
        });
    }

    // Success
    const delivery = await deliveryService.deliverOrder({
        orderId: order.id,
        deliveryAgentId: agent.id,
        bottlesDelivered: 2,
        bottlesReturned: 1 // Returning 1 less than delivered
    });
    console.log('✅ Order Delivered. Status:', delivery.status);

    // Verify Deposit Charge (1 missing bottle * depositPerBottle)
    // Need to verify DB state
    const updatedSub = await prisma.subscription.findUnique({
        where: { id: sub.id },
        include: { depositAccount: true, bottleBalance: true }
    });
    console.log('   Bottles Delivered Total:', updatedSub?.bottleBalance?.totalBottlesDelivered);
    console.log('   Bottles Given:', updatedSub?.depositAccount?.bottlesGiven);
    console.log('   Bottles Returned:', updatedSub?.depositAccount?.bottlesReturned);
    console.log('   Total Deposit Paid:', updatedSub?.depositAccount?.totalDepositPaid);

    // Fail: Already Delivered
     try {
        await deliveryService.deliverOrder({
            orderId: order.id,
            deliveryAgentId: agent.id,
            bottlesDelivered: 2,
            bottlesReturned: 2
        });
        console.error('❌ Failed to catch double delivery error');
    } catch (e: any) {
         if (e.message.includes('must be CONFIRMED')) {
            console.log('✅ Correctly caught double delivery error');
        } else {
            console.error('❌ Unexpected error:', e.message);
        }
    }

    // 3. Test Insufficient Balance
    console.log('🧪 Testing Insufficient Balance...');
    try {
        await ordersService.createOrder({
            subscriptionId: sub.id,
            productId: product.id,
            quantity: 101 // > 100
        });
        console.error('❌ Failed to catch insufficient balance error');
    } catch (e: any) {
        if (e.message.includes('Insufficient bottle balance')) {
            console.log('✅ Correctly caught balance error');
        } else {
            console.error('❌ Unexpected error:', e.message);
        }
    }

    // 4. Test Inactive Subscription
    console.log('🧪 Testing Inactive Subscription...');
    await prisma.subscription.update({
        where: { id: sub.id },
        data: { status: SubscriptionStatus.CANCELLED }
    });

    try {
        await ordersService.createOrder({
            subscriptionId: sub.id,
            productId: product.id,
            quantity: 1
        });
        console.error('❌ Failed to catch inactive subscription error');
    } catch (e: any) {
        if (e.message.includes('Subscription is not active')) {
            console.log('✅ Correctly caught inactive error');
        } else {
            console.error('❌ Unexpected error:', e.message);
        }
    }

    // 5. Test Deposit Settlement
    console.log('🧪 Testing Deposit Settlement...');
    
    await prisma.depositAccount.update({
        where: { subscriptionId: sub.id },
        data: { totalDepositPaid: 100000 } // Add plenty of deposit
    });
    
    // Also need status SELLER_APPROVED
    await prisma.subscription.update({
        where: { id: sub.id },
        data: { status: SubscriptionStatus.SELLER_APPROVED }
    });

    const settlementSub = await settlementService.settleDeposit(sub.id);
    console.log('✅ Subscription Settled. New Status:', settlementSub.status);
    
    // Verify Refund
    const refunds = await prisma.refund.findMany({
        where: { payment: { order: { subscriptionId: sub.id } } }
    });
    console.log('   Refunds found:', refunds.length);
    if (refunds.length > 0) {
        console.log('   Refund Amount:', refunds[0].amount);
    } else {
        console.error('❌ No refund created!');
    }

  } catch (e) {
    console.error('❌ Verification Failed:', e);
  } finally {
    await app.close();
  }
}

bootstrap();
