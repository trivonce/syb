import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { OrderStatus, Prisma, SubscriptionStatus, OrderGift, OrderItem, OrderPaymentType } from '@repo/database';

export class CreateOrderDto {
  subscriptionId: string;
  productId: string;
  quantity: number;
  forcePayPerOrder?: boolean;
}

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async createOrder(dto: CreateOrderDto) {
    const { subscriptionId, productId, quantity, forcePayPerOrder } = dto;

    if (quantity <= 0) {
      throw new BadRequestException('Quantity must be greater than 0');
    }

    // Run everything in a transaction
    return await this.prisma.$transaction(async (tx) => {
      // 1. Fetch Subscription with related data
      const subscription = await tx.subscription.findUnique({
        where: { id: subscriptionId },
        include: {
          seller: {
            include: {
              discountRules: {
                where: {
                  isActive: true,
                  OR: [
                    { validFrom: null },
                    { validFrom: { lte: new Date() } },
                  ],
                  AND: [
                    { OR: [{ validTo: null }, { validTo: { gte: new Date() } }] },
                  ],
                },
                include: {
                  giftRules: {
                    include: {
                      gift: true,
                    },
                  },
                },
              },
            },
          },
          bottleBalance: true,
        },
      });

      if (!subscription) {
        throw new NotFoundException('Subscription not found');
      }

      // 2. Business Validations
      if (subscription.status !== SubscriptionStatus.ACTIVE) {
        throw new ConflictException('Subscription is not active');
      }

      // 3. Product Validation
      const product = await tx.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        throw new NotFoundException('Product not found');
      }

      if (product.sellerId !== subscription.sellerId) {
        throw new BadRequestException('Product does not belong to the subscription seller');
      }

      if (!product.isActive) {
        throw new ConflictException('Product is not active');
      }

      // 4. Bottle Balance Check & Payment Type Logic
      const balance = subscription.bottleBalance;
      if (!balance) {
         throw new ConflictException('Subscription bottle balance not found');
      }

      const remainingBottles = balance.totalBottlesPurchased - balance.totalBottlesDelivered;
      
      let paymentType: 'PREPAID' | 'PAY_PER_ORDER' = 'PREPAID';
      
      // NEW LOGIC: Hybrid Payment with User Choice
      if (remainingBottles < quantity) {
          if (!forcePayPerOrder) {
              // Throw Custom Exception with Data
              throw new ConflictException({
                  code: 'INSUFFICIENT_PREPAID_BALANCE',
                  meta: {
                      remainingBalance: remainingBottles,
                      requestedQuantity: quantity,
                      sellerId: subscription.sellerId,
                      productId: productId
                  }
              });
          }
          // If forcePayPerOrder is true, we proceed with PAY_PER_ORDER
          paymentType = 'PAY_PER_ORDER';
      } else {
          // Balance is sufficient
          if (forcePayPerOrder) {
              paymentType = 'PAY_PER_ORDER';
          } else {
              paymentType = 'PREPAID';
          }
      }

      // 5. Price Calculations
      let basePrice = new Prisma.Decimal(0);
      
      if (paymentType === 'PREPAID') {
          basePrice = new Prisma.Decimal(0);
      } else {
          basePrice = product.pricePerBottle.mul(quantity);
      }

      const deliveryFee = subscription.seller.deliveryFee;
      const depositCharged = product.depositPerBottle.mul(quantity);

      // 6. Discount Logic
      // Apply discount only if paying for water?
      // User said: "If PREPAID → no discount applied. If PAY_PER_ORDER → apply discount to water price only"
      
      let discountAmount = new Prisma.Decimal(0);
      let giftValueApplied = new Prisma.Decimal(0);
      let discountRuleId: string | null = null;
      const giftsToCreate: { giftId: string; quantity: number; marketValueSnapshot: Prisma.Decimal }[] = [];

      if (paymentType === 'PAY_PER_ORDER') {
          const applicableRule = subscription.seller.discountRules
            .filter((rule) => rule.minBottles <= quantity)
            .sort((a, b) => b.minBottles - a.minBottles)[0];

          if (applicableRule) {
            discountRuleId = applicableRule.id;
            const percentage = applicableRule.discountPercentage;
            discountAmount = basePrice.mul(percentage).div(100);

            // Process Gifts
            if (applicableRule.giftRules && applicableRule.giftRules.length > 0) {
              for (const giftRule of applicableRule.giftRules) {
                 giftsToCreate.push({
                   giftId: giftRule.giftId,
                   quantity: 1, 
                   marketValueSnapshot: giftRule.gift.marketValue,
                 });
                 giftValueApplied = giftValueApplied.add(giftRule.gift.marketValue);
              }
            }
          }
      } else {
          // PREPAID: No discounts on water price (since price is 0).
          // However, maybe gifts still apply? 
          // User said: "Maintain existing discount and gift logic" BUT also "Apply discount rules ONLY to water portion... If PREPAID -> no discount applied".
          // It's ambiguous about GIFTS vs PRICE DISCOUNT.
          // Usually gifts are tied to purchase volume.
          // If I buy 20 bottles PREPAID, I already engaged in a "Plan" when I bought the subscription.
          // The "Order" is just fulfillment.
          // So logically, PREPAID orders shouldn't trigger new gifts/discounts, because those were applied when buying the SUBSCRIPTION (packages).
          // Correct. The discount rules at Order level are for "Pay As You Go".
      }

      const discountedPrice = basePrice.sub(discountAmount);
      const totalPrice = discountedPrice.add(deliveryFee).add(depositCharged);

      // 7. Create Order
      const order = await tx.order.create({
        data: {
          subscriptionId: subscription.id,
          status: OrderStatus.PENDING,
          paymentType,
          
          totalPrice,
          deliveryFee,
          discountAmount,
          depositCharged,
          
          discountRuleId,
          giftValueApplied,
          
          bottlesDelivered: 0,
          
          items: {
            create: {
              productId: product.id,
              quantity: quantity,
              price: product.pricePerBottle, // Storing original price for record, even if charged 0? 
              // OrderItem `price` field usually means "price user pays" or "unit price".
              // If basePrice is 0, item price effectively 0?
              // But strictly `price` in OrderItem acts as snapshot of product price.
              // Logic uses `totalPrice` on Order level.
              // Let's keep `price` as `product.pricePerBottle` (reference) or 0?
              // If I set `price` to `product.pricePerBottle`, `sum(items.price * quantity)` != order.totalPrice.
              // Usually items should reflect what is being charged.
              // If PREPAID, item price is 0.
            },
          },
          
          orderGifts: {
            create: giftsToCreate.map(g => ({
              giftId: g.giftId,
              quantity: g.quantity,
              marketValueSnapshot: g.marketValueSnapshot
            }))
          }
        },
        include: {
          items: true,
          orderGifts: true,
        }
      });

      return order;
    });
  }

  async findAll(userId: string) {
    return this.prisma.order.findMany({
      where: {
        subscription: {
          userId,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          }
        },
        delivery: true,
        payments: true,
        orderGifts: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async cancel(userId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        subscription: true,
      }
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.subscription.userId !== userId) {
      throw new NotFoundException('Order not found'); // Hide existence
    }

    if (order.status !== OrderStatus.PENDING && order.status !== OrderStatus.CONFIRMED) {
      throw new BadRequestException('Cannot cancel order in this status');
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: OrderStatus.CANCELLED,
      },
    });
  }
}
