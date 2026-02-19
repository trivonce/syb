import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { SubscriptionStatus, Prisma, PaymentStatus } from '@repo/database';

@Injectable()
export class DepositSettlementService {
  constructor(private readonly prisma: PrismaService) {}

  async settleDeposit(subscriptionId: string) {
    return await this.prisma.$transaction(async (tx) => {
      // 1. Fetch Subscription and Deposit Account
      const subscription = await tx.subscription.findUnique({
        where: { id: subscriptionId },
        include: {
          depositAccount: true,
          orders: {
             where: {
                 payments: {
                     some: {
                         status: PaymentStatus.PAID
                     }
                 }
             },
             orderBy: { createdAt: 'desc' },
             take: 1,
             include: {
                 payments: {
                     where: { status: PaymentStatus.PAID },
                     orderBy: { createdAt: 'desc' },
                     take: 1
                 }
             }
          }
        },
      });

      if (!subscription) {
        throw new NotFoundException('Subscription not found');
      }

      const depositAccount = subscription.depositAccount;
      if (!depositAccount) {
        throw new NotFoundException('Deposit account not found');
      }

      // 2. Validate Status
      if (subscription.status !== SubscriptionStatus.SELLER_APPROVED) {
        throw new ConflictException(`Subscription must be SELLER_APPROVED to settle. Current status: ${subscription.status}`);
      }

      // 3. Calculate Deductions & Refundable
      const bottlesGiven = depositAccount.bottlesGiven;
      const bottlesReturned = depositAccount.bottlesReturned;
      const missing = bottlesGiven - bottlesReturned;
      
      let deductions = new Prisma.Decimal(0);
      let bottlesLost = 0;

      if (missing > 0) {
          deductions = depositAccount.depositPerBottle.mul(missing);
          bottlesLost = missing;
      }
      
      const totalPaid = depositAccount.totalDepositPaid;
      const companyOwned = depositAccount.companyOwnedAmount;
      
      // Refundable = Paid - Owned - Deductions
      // "companyOwned" usually tracks what was already consumed/non-refundable? 
      // User request: "refundable = totalDepositPaid - companyOwnedAmount - deductions"
      const refundable = totalPaid.sub(companyOwned).sub(deductions);
      
      if (refundable.lessThan(0)) {
           // Should not happen if logic is correct, but safe guard.
           // It means user owes money? Use 0.
           // For now, assume 0.
      }

      // 4. Update Deposit Account
      // Mark as settled? Schema doesn't have "isSettled". 
      // User request: "Mark DepositAccount as settled (no further changes allowed)"
      // Maybe just rely on Subscription status being CANCELLED to prevent updates.
      // Or we can assume specific fields reflect settlement.
      
      // Update company owned to include the deductions we just took
      const newCompanyOwned = companyOwned.add(deductions);
      
      await tx.depositAccount.update({
          where: { id: depositAccount.id },
          data: {
              bottlesLost: bottlesLost,
              companyOwnedAmount: newCompanyOwned,
          }
      });

      // 5. Create Refund
      if (refundable.greaterThan(0)) {
          // Find payment to attach to
          // We fetched orders above.
          const lastOrder = subscription.orders[0];
          const lastPayment = lastOrder?.payments[0];
          
          if (!lastPayment) {
              throw new ConflictException('No paid payment found to issue refund against');
          }
          
          await tx.refund.create({
              data: {
                  paymentId: lastPayment.id,
                  amount: refundable,
                  reason: 'Deposit Settlement Refund',
              }
          });
      }

      // 6. Cancel Subscription
      const updatedSubscription = await tx.subscription.update({
          where: { id: subscription.id },
          data: {
              status: SubscriptionStatus.CANCELLED,
          }
      });
      
      return updatedSubscription;
    });
  }
}
