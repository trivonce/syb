import { PrismaService } from '@/infrastructure/database/prisma.service';
import { SubscriptionTopUpDto } from './dto';
export declare class SubscriptionTopUpService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    topUp(subscriptionId: string, dto: SubscriptionTopUpDto): Promise<{
        currentBalance: number;
        orderId: string;
    }>;
}
