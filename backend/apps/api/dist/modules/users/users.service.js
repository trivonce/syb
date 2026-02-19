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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
let UsersService = class UsersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findByTelegramId(telegramId) {
        const account = await this.prisma.telegramAccount.findUnique({
            where: { telegramId },
            include: { user: true },
        });
        return (account === null || account === void 0 ? void 0 : account.user) || null;
    }
    async findByPhone(phoneNumber) {
        return this.prisma.user.findUnique({ where: { phoneNumber } });
    }
    async createWithTelegram(data) {
        return this.prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    phoneNumber: data.phoneNumber,
                    language: data.language,
                    name: [data.firstName, data.lastName].filter(Boolean).join(' ') || data.username,
                },
            });
            await tx.authProvider.create({
                data: {
                    type: 'TELEGRAM',
                    externalId: data.telegramId,
                    userId: user.id,
                },
            });
            await tx.telegramAccount.create({
                data: {
                    telegramId: data.telegramId,
                    username: data.username,
                    firstName: data.firstName,
                    lastName: data.lastName,
                    photoUrl: data.photoUrl,
                    userId: user.id,
                },
            });
            return user;
        });
    }
    async linkTelegramAccount(userId, data) {
        const existing = await this.prisma.telegramAccount.findUnique({ where: { telegramId: data.telegramId } });
        if (existing) {
            throw new Error('Telegram account already linked to a user');
        }
        await this.prisma.$transaction([
            this.prisma.telegramAccount.create({
                data: Object.assign(Object.assign({}, data), { userId })
            }),
            this.prisma.authProvider.create({
                data: {
                    type: 'TELEGRAM',
                    externalId: data.telegramId,
                    userId
                }
            })
        ]);
    }
    async findById(id) {
        return this.prisma.user.findUnique({
            where: { id },
            include: {
                addresses: true,
                subscriptions: {
                    include: {
                        bottleBalance: true,
                        depositAccount: true,
                    }
                }
            },
        });
    }
    async update(id, data) {
        return this.prisma.user.update({
            where: { id },
            data,
        });
    }
    async addAddress(userId, data) {
        return this.prisma.$transaction(async (tx) => {
            if (data.isDefault) {
                await tx.userAddress.updateMany({
                    where: { userId, isDefault: true },
                    data: { isDefault: false },
                });
            }
            return tx.userAddress.create({
                data: Object.assign(Object.assign({}, data), { userId }),
            });
        });
    }
    async removeAddress(userId, addressId) {
        return this.prisma.userAddress.deleteMany({
            where: {
                id: addressId,
                userId,
            },
        });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map