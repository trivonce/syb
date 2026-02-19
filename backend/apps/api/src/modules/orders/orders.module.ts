import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrderConfirmationService } from './order-confirmation.service';
import { DeliveryService } from './delivery.service';
import { PrismaModule } from '@/infrastructure/database/prisma.module';
import { OrdersController } from './orders.controller';

@Module({
  imports: [PrismaModule],
  controllers: [OrdersController],
  providers: [OrdersService, OrderConfirmationService, DeliveryService],
  exports: [OrdersService, OrderConfirmationService, DeliveryService],
})
export class OrdersModule {}
