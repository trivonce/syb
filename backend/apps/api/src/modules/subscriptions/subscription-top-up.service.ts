
import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { SubscriptionStatus, PaymentStatus, PaymentMethod } from '@repo/database';
import { SubscriptionTopUpDto } from './dto';

@Injectable()
export class SubscriptionTopUpService {
  constructor(private readonly prisma: PrismaService) {}

  async topUp(subscriptionId: string, dto: SubscriptionTopUpDto) {
    const { productId, additionalBottleCount, paymentMethod } = dto;

    if (additionalBottleCount <= 0) {
      throw new BadRequestException('Bottle count must be greater than 0');
    }

    return await this.prisma.$transaction(async (tx) => {
      // 1. Fetch Subscription
      const subscription = await tx.subscription.findUnique({
        where: { id: subscriptionId },
        include: { bottleBalance: true }
      });

      if (!subscription) {
        throw new NotFoundException('Subscription not found');
      }

      if (subscription.status !== SubscriptionStatus.ACTIVE) {
        throw new ConflictException('Subscription is not active');
      }

      // 2. Fetch Product (to get Price)
      const product = await tx.product.findUnique({
        where: { id: productId }
      });

      if (!product) {
        throw new NotFoundException('Product not found');
      }
      
      if (product.sellerId !== subscription.sellerId) {
          throw new BadRequestException('Product does not belong to subscription seller');
      }

      // 3. Calculate Amount
      const amount = product.pricePerBottle.mul(additionalBottleCount);
      
      // 4. Update Bottle Balance
      if (!subscription.bottleBalance) {
          // Should exist if active, but safe guard
          await tx.subscriptionBottleBalance.create({
              data: {
                  subscriptionId: subscription.id,
                  totalBottlesPurchased: additionalBottleCount,
                  totalBottlesDelivered: 0
              }
          });
      } else {
          await tx.subscriptionBottleBalance.update({
              where: { id: subscription.bottleBalance.id },
              data: {
                  totalBottlesPurchased: { increment: additionalBottleCount }
              }
          });
      }

      // 5. Create Payment Record
      // We need to link payment to an Order? 
      // Schema: Payment -> Order relation is REQUIRED.
      // So we CANNOT create a payment without an Order.
      // Top-Up is technically an Order of type "Prepaid Credit"?
      // Or we need to create a dummy order?
      // User request: "Create Payment record for water price...".
      // BUT Schema says `model Payment { order Order ... }`.
      // Solution: Create a "TopUp Order" that is immediately delivered/fulfilled?
      // OR Create an Order with no items but just payment?
      // Actually, if we are buying bottles, we ARE creating an order.
      // But user said: "Increase totalBottlesPurchased... Do NOT modify totalBottlesDelivered".
      // This implies we are buying "Future Bottles".
      // So we should create an Order with status `CONFIRMED` or `DELIVERED` (but bottlesDelivered=0)?
      // If we create an Order, it shows up in history. "Top Up - 10 bottles".
      // Payment is attached to this Order.
      // Let's create an Order for the Top Up.
      
      const order = await tx.order.create({
          data: {
              subscriptionId: subscription.id,
              status: 'CONFIRMED', // Confirming the purchase of credits
              paymentType: 'PREPAID', // Technically it IS prepaid logic? Or maybe we need TOP_UP enum? 
              // Using PREPAID might be confusing if we check it later.
              // But this order is JUST for payment recording.
              // Use PREPAID for now.
              totalPrice: amount,
              deliveryFee: 0,
              discountAmount: 0,
              depositCharged: 0,
              bottlesDelivered: 0, 
              // We don't add items? Or add items to show what was bought?
              items: {
                  create: {
                      productId: product.id,
                      quantity: additionalBottleCount,
                      price: product.pricePerBottle
                  }
              },
              payments: {
                  create: {
                      amount,
                      method: paymentMethod as PaymentMethod, // Cast string to enum
                      status: PaymentStatus.PAID
                  }
              }
          }
      });

      return {
          currentBalance: (subscription.bottleBalance?.totalBottlesPurchased || 0) + additionalBottleCount - (subscription.bottleBalance?.totalBottlesDelivered || 0),
          orderId: order.id
      };
    });
  }
}
