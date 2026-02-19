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
exports.SubscriptionTopUpService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const database_1 = require("@repo/database");
let SubscriptionTopUpService = class SubscriptionTopUpService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async topUp(subscriptionId, dto) {
        const { productId, additionalBottleCount, paymentMethod } = dto;
        if (additionalBottleCount <= 0) {
            throw new common_1.BadRequestException('Bottle count must be greater than 0');
        }
        return await this.prisma.$transaction(async (tx) => {
            var _a, _b;
            const subscription = await tx.subscription.findUnique({
                where: { id: subscriptionId },
                include: { bottleBalance: true }
            });
            if (!subscription) {
                throw new common_1.NotFoundException('Subscription not found');
            }
            if (subscription.status !== database_1.SubscriptionStatus.ACTIVE) {
                throw new common_1.ConflictException('Subscription is not active');
            }
            const product = await tx.product.findUnique({
                where: { id: productId }
            });
            if (!product) {
                throw new common_1.NotFoundException('Product not found');
            }
            if (product.sellerId !== subscription.sellerId) {
                throw new common_1.BadRequestException('Product does not belong to subscription seller');
            }
            const amount = product.pricePerBottle.mul(additionalBottleCount);
            if (!subscription.bottleBalance) {
                await tx.subscriptionBottleBalance.create({
                    data: {
                        subscriptionId: subscription.id,
                        totalBottlesPurchased: additionalBottleCount,
                        totalBottlesDelivered: 0
                    }
                });
            }
            else {
                await tx.subscriptionBottleBalance.update({
                    where: { id: subscription.bottleBalance.id },
                    data: {
                        totalBottlesPurchased: { increment: additionalBottleCount }
                    }
                });
            }
            const order = await tx.order.create({
                data: {
                    subscriptionId: subscription.id,
                    status: 'CONFIRMED',
                    paymentType: 'PREPAID',
                    totalPrice: amount,
                    deliveryFee: 0,
                    discountAmount: 0,
                    depositCharged: 0,
                    bottlesDelivered: 0,
                    items: {
                        create: {
                            productId: product.id,
                            quantity: additionalBottleCount,
                            price: product.pricePerBottle
                        }
                    },
                    payments: {
                        create: {
                            amount,
                            method: paymentMethod,
                            status: database_1.PaymentStatus.PAID
                        }
                    }
                }
            });
            return {
                currentBalance: (((_a = subscription.bottleBalance) === null || _a === void 0 ? void 0 : _a.totalBottlesPurchased) || 0) + additionalBottleCount - (((_b = subscription.bottleBalance) === null || _b === void 0 ? void 0 : _b.totalBottlesDelivered) || 0),
                orderId: order.id
            };
        });
    }
};
exports.SubscriptionTopUpService = SubscriptionTopUpService;
exports.SubscriptionTopUpService = SubscriptionTopUpService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SubscriptionTopUpService);
//# sourceMappingURL=subscription-top-up.service.js.map