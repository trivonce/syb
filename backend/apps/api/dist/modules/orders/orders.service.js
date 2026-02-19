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
exports.OrdersService = exports.CreateOrderDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const database_1 = require("@repo/database");
class CreateOrderDto {
}
exports.CreateOrderDto = CreateOrderDto;
let OrdersService = class OrdersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createOrder(dto) {
        const { subscriptionId, productId, quantity, forcePayPerOrder } = dto;
        if (quantity <= 0) {
            throw new common_1.BadRequestException('Quantity must be greater than 0');
        }
        return await this.prisma.$transaction(async (tx) => {
            const subscription = await tx.subscription.findUnique({
                where: { id: subscriptionId },
                include: {
                    seller: {
                        include: {
                            discountRules: {
                                where: {
                                    isActive: true,
                                    OR: [
                                        { validFrom: null },
                                        { validFrom: { lte: new Date() } },
                                    ],
                                    AND: [
                                        { OR: [{ validTo: null }, { validTo: { gte: new Date() } }] },
                                    ],
                                },
                                include: {
                                    giftRules: {
                                        include: {
                                            gift: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                    bottleBalance: true,
                },
            });
            if (!subscription) {
                throw new common_1.NotFoundException('Subscription not found');
            }
            if (subscription.status !== database_1.SubscriptionStatus.ACTIVE) {
                throw new common_1.ConflictException('Subscription is not active');
            }
            const product = await tx.product.findUnique({
                where: { id: productId },
            });
            if (!product) {
                throw new common_1.NotFoundException('Product not found');
            }
            if (product.sellerId !== subscription.sellerId) {
                throw new common_1.BadRequestException('Product does not belong to the subscription seller');
            }
            if (!product.isActive) {
                throw new common_1.ConflictException('Product is not active');
            }
            const balance = subscription.bottleBalance;
            if (!balance) {
                throw new common_1.ConflictException('Subscription bottle balance not found');
            }
            const remainingBottles = balance.totalBottlesPurchased - balance.totalBottlesDelivered;
            let paymentType = 'PREPAID';
            if (remainingBottles < quantity) {
                if (!forcePayPerOrder) {
                    throw new common_1.ConflictException({
                        code: 'INSUFFICIENT_PREPAID_BALANCE',
                        meta: {
                            remainingBalance: remainingBottles,
                            requestedQuantity: quantity,
                            sellerId: subscription.sellerId,
                            productId: productId
                        }
                    });
                }
                paymentType = 'PAY_PER_ORDER';
            }
            else {
                if (forcePayPerOrder) {
                    paymentType = 'PAY_PER_ORDER';
                }
                else {
                    paymentType = 'PREPAID';
                }
            }
            let basePrice = new database_1.Prisma.Decimal(0);
            if (paymentType === 'PREPAID') {
                basePrice = new database_1.Prisma.Decimal(0);
            }
            else {
                basePrice = product.pricePerBottle.mul(quantity);
            }
            const deliveryFee = subscription.seller.deliveryFee;
            const depositCharged = product.depositPerBottle.mul(quantity);
            let discountAmount = new database_1.Prisma.Decimal(0);
            let giftValueApplied = new database_1.Prisma.Decimal(0);
            let discountRuleId = null;
            const giftsToCreate = [];
            if (paymentType === 'PAY_PER_ORDER') {
                const applicableRule = subscription.seller.discountRules
                    .filter((rule) => rule.minBottles <= quantity)
                    .sort((a, b) => b.minBottles - a.minBottles)[0];
                if (applicableRule) {
                    discountRuleId = applicableRule.id;
                    const percentage = applicableRule.discountPercentage;
                    discountAmount = basePrice.mul(percentage).div(100);
                    if (applicableRule.giftRules && applicableRule.giftRules.length > 0) {
                        for (const giftRule of applicableRule.giftRules) {
                            giftsToCreate.push({
                                giftId: giftRule.giftId,
                                quantity: 1,
                                marketValueSnapshot: giftRule.gift.marketValue,
                            });
                            giftValueApplied = giftValueApplied.add(giftRule.gift.marketValue);
                        }
                    }
                }
            }
            else {
            }
            const discountedPrice = basePrice.sub(discountAmount);
            const totalPrice = discountedPrice.add(deliveryFee).add(depositCharged);
            const order = await tx.order.create({
                data: {
                    subscriptionId: subscription.id,
                    status: database_1.OrderStatus.PENDING,
                    paymentType,
                    totalPrice,
                    deliveryFee,
                    discountAmount,
                    depositCharged,
                    discountRuleId,
                    giftValueApplied,
                    bottlesDelivered: 0,
                    items: {
                        create: {
                            productId: product.id,
                            quantity: quantity,
                            price: product.pricePerBottle,
                        },
                    },
                    orderGifts: {
                        create: giftsToCreate.map(g => ({
                            giftId: g.giftId,
                            quantity: g.quantity,
                            marketValueSnapshot: g.marketValueSnapshot
                        }))
                    }
                },
                include: {
                    items: true,
                    orderGifts: true,
                }
            });
            return order;
        });
    }
    async findAll(userId) {
        return this.prisma.order.findMany({
            where: {
                subscription: {
                    userId,
                },
            },
            include: {
                items: {
                    include: {
                        product: true,
                    }
                },
                delivery: true,
                payments: true,
                orderGifts: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async cancel(userId, orderId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: {
                subscription: true,
            }
        });
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        if (order.subscription.userId !== userId) {
            throw new common_1.NotFoundException('Order not found');
        }
        if (order.status !== database_1.OrderStatus.PENDING && order.status !== database_1.OrderStatus.CONFIRMED) {
            throw new common_1.BadRequestException('Cannot cancel order in this status');
        }
        return this.prisma.order.update({
            where: { id: orderId },
            data: {
                status: database_1.OrderStatus.CANCELLED,
            },
        });
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map