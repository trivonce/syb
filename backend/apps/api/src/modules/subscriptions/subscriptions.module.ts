import { Module } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { PrismaModule } from '@/infrastructure/database/prisma.module';
import { DepositSettlementService } from './deposit-settlement.service';
import { SubscriptionTopUpService } from './subscription-top-up.service';
import { SubscriptionsController } from './subscriptions.controller';

@Module({
  imports: [PrismaModule],
  controllers: [SubscriptionsController],
  providers: [SubscriptionsService, DepositSettlementService, SubscriptionTopUpService],
  exports: [SubscriptionsService, SubscriptionTopUpService],
})
export class SubscriptionsModule {}
