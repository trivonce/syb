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
exports.DepositSettlementService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
const database_1 = require("@repo/database");
let DepositSettlementService = class DepositSettlementService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async settleDeposit(subscriptionId) {
        return await this.prisma.$transaction(async (tx) => {
            const subscription = await tx.subscription.findUnique({
                where: { id: subscriptionId },
                include: {
                    depositAccount: true,
                    orders: {
                        where: {
                            payments: {
                                some: {
                                    status: database_1.PaymentStatus.PAID
                                }
                            }
                        },
                        orderBy: { createdAt: 'desc' },
                        take: 1,
                        include: {
                            payments: {
                                where: { status: database_1.PaymentStatus.PAID },
                                orderBy: { createdAt: 'desc' },
                                take: 1
                            }
                        }
                    }
                },
            });
            if (!subscription) {
                throw new common_1.NotFoundException('Subscription not found');
            }
            const depositAccount = subscription.depositAccount;
            if (!depositAccount) {
                throw new common_1.NotFoundException('Deposit account not found');
            }
            if (subscription.status !== database_1.SubscriptionStatus.SELLER_APPROVED) {
                throw new common_1.ConflictException(`Subscription must be SELLER_APPROVED to settle. Current status: ${subscription.status}`);
            }
            const bottlesGiven = depositAccount.bottlesGiven;
            const bottlesReturned = depositAccount.bottlesReturned;
            const missing = bottlesGiven - bottlesReturned;
            let deductions = new database_1.Prisma.Decimal(0);
            let bottlesLost = 0;
            if (missing > 0) {
                deductions = depositAccount.depositPerBottle.mul(missing);
                bottlesLost = missing;
            }
            const totalPaid = depositAccount.totalDepositPaid;
            const companyOwned = depositAccount.companyOwnedAmount;
            const refundable = totalPaid.sub(companyOwned).sub(deductions);
            if (refundable.lessThan(0)) {
            }
            const newCompanyOwned = companyOwned.add(deductions);
            await tx.depositAccount.update({
                where: { id: depositAccount.id },
                data: {
                    bottlesLost: bottlesLost,
                    companyOwnedAmount: newCompanyOwned,
                }
            });
            if (refundable.greaterThan(0)) {
                const lastOrder = subscription.orders[0];
                const lastPayment = lastOrder === null || lastOrder === void 0 ? void 0 : lastOrder.payments[0];
                if (!lastPayment) {
                    throw new common_1.ConflictException('No paid payment found to issue refund against');
                }
                await tx.refund.create({
                    data: {
                        paymentId: lastPayment.id,
                        amount: refundable,
                        reason: 'Deposit Settlement Refund',
                    }
                });
            }
            const updatedSubscription = await tx.subscription.update({
                where: { id: subscription.id },
                data: {
                    status: database_1.SubscriptionStatus.CANCELLED,
                }
            });
            return updatedSubscription;
        });
    }
};
exports.DepositSettlementService = DepositSettlementService;
exports.DepositSettlementService = DepositSettlementService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DepositSettlementService);
//# sourceMappingURL=deposit-settlement.service.js.map