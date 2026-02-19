import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { OrderStatus, Prisma, PaymentMethod, PaymentStatus } from '@repo/database';

export class ConfirmOrderDto {
  orderId: string;
  paymentMethod: PaymentMethod;
  paidAmount: number;
}

@Injectable()
export class OrderConfirmationService {
  constructor(private readonly prisma: PrismaService) {}

  async confirmOrder(dto: ConfirmOrderDto) {
    const { orderId, paymentMethod, paidAmount } = dto;

    return await this.prisma.$transaction(async (tx) => {
      // 1. Fetch Order
      const order = await tx.order.findUnique({
        where: { id: orderId },
      });

      if (!order) {
        throw new NotFoundException('Order not found');
      }

      if (order.deletedAt) {
        throw new NotFoundException('Order is deleted');
      }

      // 2. Validate Status
      if (order.status !== OrderStatus.PENDING) {
        throw new ConflictException(`Order cannot be confirmed. Current status: ${order.status}`);
      }

      // 3. Validate Amount
      const paidDecimal = new Prisma.Decimal(paidAmount);
      if (!paidDecimal.equals(order.totalPrice)) {
        throw new BadRequestException(
          `Paid amount (${paidDecimal}) does not match order total (${order.totalPrice})`
        );
      }

      // 4. Create Payment
      await tx.payment.create({
        data: {
          orderId: order.id,
          amount: paidDecimal,
          method: paymentMethod,
          status: PaymentStatus.PAID,
        },
      });

      // 5. Update Order Status
      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: {
          status: OrderStatus.CONFIRMED,
        },
      });

      return updatedOrder;
    });
  }
}
