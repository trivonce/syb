import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Prisma } from '@repo/database';
export declare class CreateSubscriptionDto {
    userId: string;
    sellerId: string;
    initialBottleCount: number;
    deliveryAddressId: string;
}
export declare class SubscriptionsService {
    private prisma;
    constructor(prisma: PrismaService);
    createSubscription(dto: CreateSubscriptionDto): Promise<{
        id: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import("@repo/database").$Enums.SubscriptionStatus;
        sellerId: string;
        label: string | null;
    }>;
    requestCancellation(userId: string, subscriptionId: string): Promise<{
        id: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import("@repo/database").$Enums.SubscriptionStatus;
        sellerId: string;
        label: string | null;
    }>;
    approveCancellation(sellerId: string, subscriptionId: string): Promise<{
        id: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import("@repo/database").$Enums.SubscriptionStatus;
        sellerId: string;
        label: string | null;
    }>;
    rejectCancellation(sellerId: string, subscriptionId: string): Promise<{
        id: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import("@repo/database").$Enums.SubscriptionStatus;
        sellerId: string;
        label: string | null;
    }>;
    findActive(userId: string): Promise<{
        seller: {
            name: string;
            id: string;
            isActive: boolean;
            deletedAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            description: string | null;
            deliveryFee: Prisma.Decimal;
            waterSource: import("@repo/database").$Enums.WaterSourceType;
            depositPolicy: string | null;
            commissionPercentage: Prisma.Decimal;
        };
        depositAccount: {
            id: string;
            deletedAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            subscriptionId: string;
            depositPerBottle: Prisma.Decimal;
            bottlesGiven: number;
            bottlesReturned: number;
            bottlesLost: number;
            totalDepositPaid: Prisma.Decimal;
            companyOwnedAmount: Prisma.Decimal;
        };
        bottleBalance: {
            id: string;
            deletedAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            subscriptionId: string;
            totalBottlesPurchased: number;
            totalBottlesDelivered: number;
        };
        deliveryAddress: {
            address: {
                id: string;
                deletedAt: Date | null;
                createdAt: Date;
                updatedAt: Date;
                regionId: number | null;
                districtId: number | null;
                userId: string;
                address: string;
                latitude: Prisma.Decimal | null;
                longitude: Prisma.Decimal | null;
                isDefault: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            subscriptionId: string;
            addressId: string;
        };
    } & {
        id: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import("@repo/database").$Enums.SubscriptionStatus;
        sellerId: string;
        label: string | null;
    }>;
    cancel(userId: string, subscriptionId: string): Promise<{
        id: string;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        status: import("@repo/database").$Enums.SubscriptionStatus;
        sellerId: string;
        label: string | null;
    }>;
}
