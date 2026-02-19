import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Prisma } from '@repo/database';
export declare class CreateOrderDto {
    subscriptionId: string;
    productId: string;
    quantity: number;
    forcePayPerOrder?: boolean;
}
export declare class OrdersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createOrder(dto: CreateOrderDto): Promise<{
        items: {
            id: string;
            productId: string;
            quantity: number;
            price: Prisma.Decimal;
            orderId: string;
        }[];
        orderGifts: {
            id: string;
            createdAt: Date;
            quantity: number;
            orderId: string;
            marketValueSnapshot: Prisma.Decimal;
            giftId: string;
        }[];
    } & {
        id: string;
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
        subscriptionId: string;
    }>;
    findAll(userId: string): Promise<({
        delivery: {
            id: string;
            status: import("@repo/database").$Enums.DeliveryStatus;
            createdAt: Date;
            updatedAt: Date;
            orderId: string;
            deliveryAgentId: string;
        };
        items: ({
            product: {
                id: string;
                deletedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
                sellerId: string;
                name: string;
                isActive: boolean;
                volume: Prisma.Decimal;
                pricePerBottle: Prisma.Decimal;
                depositPerBottle: Prisma.Decimal;
            };
        } & {
            id: string;
            productId: string;
            quantity: number;
            price: Prisma.Decimal;
            orderId: string;
        })[];
        orderGifts: {
            id: string;
            createdAt: Date;
            quantity: number;
            orderId: string;
            marketValueSnapshot: Prisma.Decimal;
            giftId: string;
        }[];
        payments: {
            id: string;
            status: import("@repo/database").$Enums.PaymentStatus;
            createdAt: Date;
            orderId: string;
            amount: Prisma.Decimal;
            method: import("@repo/database").$Enums.PaymentMethod;
        }[];
    } & {
        id: string;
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
        subscriptionId: string;
    })[]>;
    cancel(userId: string, orderId: string): Promise<{
        id: string;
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
        subscriptionId: string;
    }>;
}
