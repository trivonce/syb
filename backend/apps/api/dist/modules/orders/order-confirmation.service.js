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
exports.OrderConfirmationService = exports.ConfirmOrderDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const database_1 = require("@repo/database");
class ConfirmOrderDto {
}
exports.ConfirmOrderDto = ConfirmOrderDto;
let OrderConfirmationService = class OrderConfirmationService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async confirmOrder(dto) {
        const { orderId, paymentMethod, paidAmount } = dto;
        return await this.prisma.$transaction(async (tx) => {
            const order = await tx.order.findUnique({
                where: { id: orderId },
            });
            if (!order) {
                throw new common_1.NotFoundException('Order not found');
            }
            if (order.deletedAt) {
                throw new common_1.NotFoundException('Order is deleted');
            }
            if (order.status !== database_1.OrderStatus.PENDING) {
                throw new common_1.ConflictException(`Order cannot be confirmed. Current status: ${order.status}`);
            }
            const paidDecimal = new database_1.Prisma.Decimal(paidAmount);
            if (!paidDecimal.equals(order.totalPrice)) {
                throw new common_1.BadRequestException(`Paid amount (${paidDecimal}) does not match order total (${order.totalPrice})`);
            }
            await tx.payment.create({
                data: {
                    orderId: order.id,
                    amount: paidDecimal,
                    method: paymentMethod,
                    status: database_1.PaymentStatus.PAID,
                },
            });
            const updatedOrder = await tx.order.update({
                where: { id: order.id },
                data: {
                    status: database_1.OrderStatus.CONFIRMED,
                },
            });
            return updatedOrder;
        });
    }
};
exports.OrderConfirmationService = OrderConfirmationService;
exports.OrderConfirmationService = OrderConfirmationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OrderConfirmationService);
//# sourceMappingURL=order-confirmation.service.js.map