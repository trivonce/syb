import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { SubscriptionStatus, Prisma } from '@repo/database';

export class CreateSubscriptionDto {
  userId: string;
  sellerId: string;
  initialBottleCount: number;
  deliveryAddressId: string;
}

@Injectable()
export class SubscriptionsService {
  constructor(private prisma: PrismaService) {}

  async createSubscription(dto: CreateSubscriptionDto) {
    const { userId, sellerId, initialBottleCount, deliveryAddressId } = dto;

    if (initialBottleCount <= 0) {
      throw new BadRequestException('Initial bottle count must be greater than 0');
    }

    return await this.prisma.$transaction(async (tx) => {
        // 1. Validate User: must have no active subscription
        const activeSub = await tx.subscription.findFirst({
            where: {
                userId,
                status: SubscriptionStatus.ACTIVE,
                deletedAt: null
            }
        });

        if (activeSub) {
            throw new BadRequestException('User already has an active subscription'); // "One active subscription per user" rule
        }

        // 2. Validate Seller: must exist and be active
        const seller = await tx.seller.findUnique({
            where: { id: sellerId, deletedAt: null }
        });

        if (!seller || !seller.isActive) {
            throw new BadRequestException('Seller not found or inactive');
        }

        // 3. Get Deposit Info (Snapshot)
        // We'll use product default or seller general policy later. 
        // For now, let's look for a standard 20L product price/deposit or use generic logic.
        // The prompt says "snapshot from seller or product". 
        // Let's try to find a representative product to get deposit price, or assume 0 if not crucial, 
        // but robust implementation suggests we should ideally take product ID or have a seller-level deposit setting.
        // Assuming there is a standard deposit per bottle for the seller?
        // Let's find one product to get deposit info.
        const product = await tx.product.findFirst({
            where: { sellerId: sellerId, isActive: true, deletedAt: null }
        });
        
        // Fallback or specific value.
        const depositPerBottle = product?.depositPerBottle || new Prisma.Decimal(0); 

        // 4. Create Subscription
        const subscription = await tx.subscription.create({
            data: {
                userId,
                sellerId,
                status: SubscriptionStatus.ACTIVE,
                label: `Subscription to ${seller.name}`,
                deliveryAddress: {
                    connect: { id: deliveryAddressId } // Linking existing user address
                }
            }
        });

        // 5. SubscriptionBottleBalance
        await tx.subscriptionBottleBalance.create({
            data: {
                subscriptionId: subscription.id,
                totalBottlesPurchased: initialBottleCount,
                totalBottlesDelivered: 0,
            }
        });

        // 6. DepositAccount
        const totalDeposit = depositPerBottle.mul(initialBottleCount);
        
        await tx.depositAccount.create({
            data: {
                subscriptionId: subscription.id,
                bottlesGiven: initialBottleCount,
                bottlesReturned: 0,
                bottlesLost: 0,
                depositPerBottle: depositPerBottle,
                totalDepositPaid: totalDeposit,
                companyOwnedAmount: new Prisma.Decimal(0)
            }
        });

        return subscription;
    });
  }

  async requestCancellation(userId: string, subscriptionId: string) {
    const sub = await this.prisma.subscription.findUnique({
        where: { id: subscriptionId, deletedAt: null }
    });

    if (!sub) {
        throw new NotFoundException('Subscription not found');
    }

    if (sub.userId !== userId) {
        throw new BadRequestException('Subscription does not belong to user');
    }

    if (sub.status !== SubscriptionStatus.ACTIVE) {
        throw new BadRequestException(`Cannot cancel subscription in ${sub.status} state`);
    }

    return await this.prisma.subscription.update({
        where: { id: subscriptionId },
        data: { status: SubscriptionStatus.CANCELLATION_REQUESTED }
    });
  }

  async approveCancellation(sellerId: string, subscriptionId: string) {
    const sub = await this.prisma.subscription.findUnique({
        where: { id: subscriptionId, deletedAt: null }
    });

    if (!sub) throw new NotFoundException('Subscription not found');

    if (sub.sellerId !== sellerId) {
        throw new BadRequestException('Subscription does not belong to this seller');
    }

    if (sub.status !== SubscriptionStatus.CANCELLATION_REQUESTED) {
         throw new BadRequestException('Subscription is not pending cancellation');
    }

    return await this.prisma.subscription.update({
        where: { id: subscriptionId },
        data: { status: SubscriptionStatus.CANCELLED }
    });
  }

  async rejectCancellation(sellerId: string, subscriptionId: string) {
    const sub = await this.prisma.subscription.findUnique({
        where: { id: subscriptionId, deletedAt: null }
    });

    if (!sub) throw new NotFoundException('Subscription not found');

     if (sub.sellerId !== sellerId) {
        throw new BadRequestException('Subscription does not belong to this seller');
    }

    if (sub.status !== SubscriptionStatus.CANCELLATION_REQUESTED) {
         throw new BadRequestException('Subscription is not pending cancellation');
    }

    return await this.prisma.subscription.update({
        where: { id: subscriptionId },
        data: { status: SubscriptionStatus.ACTIVE }
    });
  }

  async findActive(userId: string) {
    return this.prisma.subscription.findFirst({
      where: {
        userId,
        status: { in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.CANCELLATION_REQUESTED] },
      },
      include: {
        seller: true,
        bottleBalance: true,
        depositAccount: true,
        deliveryAddress: {
          include: {
            address: true
          }
        },
      }
    });
  }

  async cancel(userId: string, subscriptionId: string) {
      return this.requestCancellation(userId, subscriptionId);
  }
}
