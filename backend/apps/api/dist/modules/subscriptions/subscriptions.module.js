"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsModule = void 0;
const common_1 = require("@nestjs/common");
const subscriptions_service_1 = require("./subscriptions.service");
const prisma_module_1 = require("../../infrastructure/database/prisma.module");
const deposit_settlement_service_1 = require("./deposit-settlement.service");
const subscription_top_up_service_1 = require("./subscription-top-up.service");
const subscriptions_controller_1 = require("./subscriptions.controller");
let SubscriptionsModule = class SubscriptionsModule {
};
exports.SubscriptionsModule = SubscriptionsModule;
exports.SubscriptionsModule = SubscriptionsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule],
        controllers: [subscriptions_controller_1.SubscriptionsController],
        providers: [subscriptions_service_1.SubscriptionsService, deposit_settlement_service_1.DepositSettlementService, subscription_top_up_service_1.SubscriptionTopUpService],
        exports: [subscriptions_service_1.SubscriptionsService, subscription_top_up_service_1.SubscriptionTopUpService],
    })
], SubscriptionsModule);
//# sourceMappingURL=subscriptions.module.js.map