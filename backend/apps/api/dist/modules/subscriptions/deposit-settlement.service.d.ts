import { PrismaService } from '@/infrastructure/database/prisma.service';
export declare class DepositSettlementService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    settleDeposit(subscriptionId: string): Promise<{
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
