import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Prisma, PaymentMethod } from '@repo/database';
export declare class ConfirmOrderDto {
    orderId: string;
    paymentMethod: PaymentMethod;
    paidAmount: number;
}
export declare class OrderConfirmationService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    confirmOrder(dto: ConfirmOrderDto): Promise<{
        id: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        subscriptionId: string;
        status: import("@repo/database").$Enums.OrderStatus;
        paymentType: import("@repo/database").$Enums.OrderPaymentType;
        totalPrice: Prisma.Decimal;
        deliveryFee: Prisma.Decimal;
        discountAmount: Prisma.Decimal;
        bottlesDelivered: number;
        depositCharged: Prisma.Decimal;
        discountRuleId: string | null;
        giftValueApplied: Prisma.Decimal;
    }>;
}
