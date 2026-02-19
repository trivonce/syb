import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionTopUpService } from './subscription-top-up.service';
import { Subscription } from '@repo/database';
import { SubscriptionTopUpDto } from './dto';
export declare class SubscriptionsController {
    private readonly subscriptionsService;
    private readonly subscriptionTopUpService;
    constructor(subscriptionsService: SubscriptionsService, subscriptionTopUpService: SubscriptionTopUpService);
    findActive(req: any): Promise<Subscription | null>;
    cancel(req: any, id: string): Promise<Subscription>;
    topUp(req: any, id: string, dto: SubscriptionTopUpDto): Promise<{
        currentBalance: number;
        orderId: string;
    }>;
}
