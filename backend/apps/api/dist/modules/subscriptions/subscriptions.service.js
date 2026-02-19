"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsService = exports.CreateSubscriptionDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const database_1 = require("@repo/database");
class CreateSubscriptionDto {
}
exports.CreateSubscriptionDto = CreateSubscriptionDto;
let SubscriptionsService = class SubscriptionsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createSubscription(dto) {
        const { userId, sellerId, initialBottleCount, deliveryAddressId } = dto;
        if (initialBottleCount <= 0) {
            throw new common_1.BadRequestException('Initial bottle count must be greater than 0');
        }
        return await this.prisma.$transaction(async (tx) => {
            const activeSub = await tx.subscription.findFirst({
                where: {
                    userId,
                    status: database_1.SubscriptionStatus.ACTIVE,
                    deletedAt: null
                }
            });
            if (activeSub) {
                throw new common_1.BadRequestException('User already has an active subscription');
            }
            const seller = await tx.seller.findUnique({
                where: { id: sellerId, deletedAt: null }
            });
            if (!seller || !seller.isActive) {
                throw new common_1.BadRequestException('Seller not found or inactive');
            }
            const product = await tx.product.findFirst({
                where: { sellerId: sellerId, isActive: true, deletedAt: null }
            });
            const depositPerBottle = (product === null || product === void 0 ? void 0 : product.depositPerBottle) || new database_1.Prisma.Decimal(0);
            const subscription = await tx.subscription.create({
                data: {
                    userId,
                    sellerId,
                    status: database_1.SubscriptionStatus.ACTIVE,
                    label: `Subscription to ${seller.name}`,
                    deliveryAddress: {
                        connect: { id: deliveryAddressId }
                    }
                }
            });
            await tx.subscriptionBottleBalance.create({
                data: {
                    subscriptionId: subscription.id,
                    totalBottlesPurchased: initialBottleCount,
                    totalBottlesDelivered: 0,
                }
            });
            const totalDeposit = depositPerBottle.mul(initialBottleCount);
            await tx.depositAccount.create({
                data: {
                    subscriptionId: subscription.id,
                    bottlesGiven: initialBottleCount,
                    bottlesReturned: 0,
                    bottlesLost: 0,
                    depositPerBottle: depositPerBottle,
                    totalDepositPaid: totalDeposit,
                    companyOwnedAmount: new database_1.Prisma.Decimal(0)
                }
            });
            return subscription;
        });
    }
    async requestCancellation(userId, subscriptionId) {
        const sub = await this.prisma.subscription.findUnique({
            where: { id: subscriptionId, deletedAt: null }
        });
        if (!sub) {
            throw new common_1.NotFoundException('Subscription not found');
        }
        if (sub.userId !== userId) {
            throw new common_1.BadRequestException('Subscription does not belong to user');
        }
        if (sub.status !== database_1.SubscriptionStatus.ACTIVE) {
            throw new common_1.BadRequestException(`Cannot cancel subscription in ${sub.status} state`);
        }
        return await this.prisma.subscription.update({
            where: { id: subscriptionId },
            data: { status: database_1.SubscriptionStatus.CANCELLATION_REQUESTED }
        });
    }
    async approveCancellation(sellerId, subscriptionId) {
        const sub = await this.prisma.subscription.findUnique({
            where: { id: subscriptionId, deletedAt: null }
        });
        if (!sub)
            throw new common_1.NotFoundException('Subscription not found');
        if (sub.sellerId !== sellerId) {
            throw new common_1.BadRequestException('Subscription does not belong to this seller');
        }
        if (sub.status !== database_1.SubscriptionStatus.CANCELLATION_REQUESTED) {
            throw new common_1.BadRequestException('Subscription is not pending cancellation');
        }
        return await this.prisma.subscription.update({
            where: { id: subscriptionId },
            data: { status: database_1.SubscriptionStatus.CANCELLED }
        });
    }
    async rejectCancellation(sellerId, subscriptionId) {
        const sub = await this.prisma.subscription.findUnique({
            where: { id: subscriptionId, deletedAt: null }
        });
        if (!sub)
            throw new common_1.NotFoundException('Subscription not found');
        if (sub.sellerId !== sellerId) {
            throw new common_1.BadRequestException('Subscription does not belong to this seller');
        }
        if (sub.status !== database_1.SubscriptionStatus.CANCELLATION_REQUESTED) {
            throw new common_1.BadRequestException('Subscription is not pending cancellation');
        }
        return await this.prisma.subscription.update({
            where: { id: subscriptionId },
            data: { status: database_1.SubscriptionStatus.ACTIVE }
        });
    }
    async findActive(userId) {
        return this.prisma.subscription.findFirst({
            where: {
                userId,
                status: { in: [database_1.SubscriptionStatus.ACTIVE, database_1.SubscriptionStatus.CANCELLATION_REQUESTED] },
            },
            include: {
                seller: true,
                bottleBalance: true,
                depositAccount: true,
                deliveryAddress: {
                    include: {
                        address: true
                    }
                },
            }
        });
    }
    async cancel(userId, subscriptionId) {
        return this.requestCancellation(userId, subscriptionId);
    }
};
exports.SubscriptionsService = SubscriptionsService;
exports.SubscriptionsService = SubscriptionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SubscriptionsService);
//# sourceMappingURL=subscriptions.service.js.map