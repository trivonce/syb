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
exports.DeliveryService = exports.DeliverOrderDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const database_1 = require("@repo/database");
class DeliverOrderDto {
}
exports.DeliverOrderDto = DeliverOrderDto;
let DeliveryService = class DeliveryService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async deliverOrder(dto) {
        const { orderId, deliveryAgentId, bottlesDelivered, bottlesReturned } = dto;
        if (bottlesDelivered <= 0) {
            throw new common_1.BadRequestException('Bottles delivered must be greater than 0');
        }
        return await this.prisma.$transaction(async (tx) => {
            var _a, _b, _c, _d;
            const order = await tx.order.findUnique({
                where: { id: orderId },
                include: {
                    subscription: {
                        include: {
                            deliveryAddress: true,
                            bottleBalance: true,
                            depositAccount: true,
                        }
                    },
                }
            });
            if (!order) {
                throw new common_1.NotFoundException('Order not found');
            }
            if (order.deletedAt) {
                throw new common_1.NotFoundException('Order is deleted');
            }
            if (order.status !== database_1.OrderStatus.CONFIRMED) {
                throw new common_1.ConflictException(`Order must be CONFIRMED to deliver. Current status: ${order.status}`);
            }
            const agent = await tx.deliveryAgent.findUnique({
                where: { id: deliveryAgentId },
            });
            if (!agent) {
                throw new common_1.NotFoundException('Delivery agent not found');
            }
            if (agent.sellerId !== order.subscription.sellerId) {
                throw new common_1.BadRequestException('Delivery agent does not belong to the order seller');
            }
            const balance = order.subscription.bottleBalance;
            if (!balance) {
                throw new common_1.ConflictException('Subscription bottle balance not found');
            }
            const remainingBottles = balance.totalBottlesPurchased - balance.totalBottlesDelivered;
            if (order.paymentType === 'PREPAID') {
                if (bottlesDelivered > remainingBottles) {
                    throw new common_1.ConflictException(`Cannot deliver ${bottlesDelivered}. Only ${remainingBottles} remaining in prepaid balance.`);
                }
            }
            const subAddress = order.subscription.deliveryAddress;
            if (subAddress) {
                const userAddress = await tx.userAddress.findUnique({
                    where: { id: subAddress.addressId },
                    include: { region: true, district: true }
                });
                if (userAddress) {
                    await tx.orderAddressSnapshot.create({
                        data: {
                            orderId: order.id,
                            address: userAddress.address,
                            region: ((_a = userAddress.region) === null || _a === void 0 ? void 0 : _a.nameUz) || ((_b = userAddress.region) === null || _b === void 0 ? void 0 : _b.nameRu) || '',
                            city: ((_c = userAddress.district) === null || _c === void 0 ? void 0 : _c.nameUz) || ((_d = userAddress.district) === null || _d === void 0 ? void 0 : _d.nameRu) || '',
                            latitude: userAddress.latitude,
                            longitude: userAddress.longitude,
                        }
                    });
                }
            }
            if (order.paymentType === 'PREPAID') {
                await tx.subscriptionBottleBalance.update({
                    where: { id: balance.id },
                    data: {
                        totalBottlesDelivered: { increment: bottlesDelivered },
                    },
                });
            }
            else {
            }
            const depositAccount = order.subscription.depositAccount;
            if (depositAccount) {
                let charge = new database_1.Prisma.Decimal(0);
                if (bottlesReturned < bottlesDelivered) {
                    const missing = bottlesDelivered - bottlesReturned;
                    charge = depositAccount.depositPerBottle.mul(missing);
                }
                await tx.depositAccount.update({
                    where: { id: depositAccount.id },
                    data: {
                        bottlesGiven: { increment: bottlesDelivered },
                        bottlesReturned: { increment: bottlesReturned },
                        totalDepositPaid: { increment: charge },
                    }
                });
            }
            await tx.delivery.create({
                data: {
                    orderId: order.id,
                    deliveryAgentId: agent.id,
                    status: database_1.DeliveryStatus.DELIVERED,
                }
            });
            const updatedOrder = await tx.order.update({
                where: { id: order.id },
                data: {
                    status: database_1.OrderStatus.DELIVERED,
                    bottlesDelivered: bottlesDelivered,
                }
            });
            return updatedOrder;
        });
    }
};
exports.DeliveryService = DeliveryService;
exports.DeliveryService = DeliveryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DeliveryService);
//# sourceMappingURL=delivery.service.js.map