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
exports.SellersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../infrastructure/database/prisma.service");
let SellersService = class SellersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(query) {
        const where = { isActive: true };
        if (query === null || query === void 0 ? void 0 : query.districtId) {
            where.OR = [
                { districts: { some: { districtId: query.districtId } } },
                {
                    AND: [
                        { regions: { some: { regionId: query.regionId } } },
                        { districts: { none: { district: { regionId: query.regionId } } } }
                    ]
                }
            ];
        }
        else if (query === null || query === void 0 ? void 0 : query.regionId) {
            where.regions = { some: { regionId: query.regionId } };
        }
        return this.prisma.seller.findMany({
            where,
            include: {
                locations: true,
                regions: true,
                districts: true,
                media: true,
                products: true,
                discountRules: {
                    where: { isActive: true }
                },
            }
        });
    }
    async findOne(id) {
        return this.prisma.seller.findUnique({
            where: { id },
            include: {
                locations: true,
                regions: true,
                products: {
                    where: { isActive: true }
                },
                discountRules: {
                    where: { isActive: true },
                    include: {
                        giftRules: {
                            include: { gift: true }
                        }
                    }
                },
                media: true,
                certificates: true,
                contacts: true,
            }
        });
    }
};
exports.SellersService = SellersService;
exports.SellersService = SellersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SellersService);
//# sourceMappingURL=sellers.service.js.map