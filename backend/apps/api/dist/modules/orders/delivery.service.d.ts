import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Prisma } from '@repo/database';
export declare class DeliverOrderDto {
    orderId: string;
    deliveryAgentId: string;
    bottlesDelivered: number;
    bottlesReturned: number;
}
export declare class DeliveryService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    deliverOrder(dto: DeliverOrderDto): Promise<{
        id: string;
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
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
