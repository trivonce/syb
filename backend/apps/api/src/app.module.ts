import { Module } from '@nestjs/common';
import { PrismaModule } from './infrastructure/database/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { OrdersModule } from '@/modules/orders/orders.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { SellersModule } from './modules/sellers/sellers.module';
import { ReferenceModule } from './modules/reference/reference.module';

@Module({
  imports: [PrismaModule, AuthModule, OrdersModule, SubscriptionsModule, SellersModule, ReferenceModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
