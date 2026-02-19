"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("../app.module");
const orders_service_1 = require("../modules/orders/orders.service");
const order_confirmation_service_1 = require("../modules/orders/order-confirmation.service");
const delivery_service_1 = require("../modules/orders/delivery.service");
const deposit_settlement_service_1 = require("../modules/subscriptions/deposit-settlement.service");
const prisma_service_1 = require("../infrastructure/database/prisma.service");
const database_1 = require("@repo/database");
async function bootstrap() {
    var _a, _b, _c, _d;
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const ordersService = app.get(orders_service_1.OrdersService);
    const confirmationService = app.get(order_confirmation_service_1.OrderConfirmationService);
    const deliveryService = app.get(delivery_service_1.DeliveryService);
    const settlementService = app.get(deposit_settlement_service_1.DepositSettlementService);
    const prisma = app.get(prisma_service_1.PrismaService);
    console.log('🚀 Starting Verification...');
    try {
        const seller = await prisma.seller.findFirst();
        if (!seller)
            throw new Error('No seller found');
        const product = await prisma.product.findFirst({ where: { sellerId: seller.id } });
        if (!product)
            throw new Error('No product found');
        const user = await prisma.user.findFirst();
        if (!user)
            throw new Error('No user found');
        let sub = await prisma.subscription.findFirst({
            where: { userId: user.id, sellerId: seller.id }
        });
        if (!sub) {
            sub = await prisma.subscription.create({
                data: {
                    userId: user.id,
                    sellerId: seller.id,
                    status: database_1.SubscriptionStatus.ACTIVE,
                }
            });
        }
        else {
            await prisma.subscription.update({
                where: { id: sub.id },
                data: { status: database_1.SubscriptionStatus.ACTIVE }
            });
        }
        await prisma.subscriptionBottleBalance.upsert({
            where: { subscriptionId: sub.id },
            update: { totalBottlesPurchased: 100, totalBottlesDelivered: 0 },
            create: { subscriptionId: sub.id, totalBottlesPurchased: 100, totalBottlesDelivered: 0 }
        });
        await prisma.depositAccount.upsert({
            where: { subscriptionId: sub.id },
            update: { depositPerBottle: 10000 },
            create: { subscriptionId: sub.id, depositPerBottle: 10000 }
        });
        await prisma.discountRule.create({
            data: {
                sellerId: seller.id,
                minBottles: 2,
                discountPercentage: 10,
                isActive: true
            }
        });
        console.log('🧪 Testing Success Case...');
        const order = await ordersService.createOrder({
            subscriptionId: sub.id,
            productId: product.id,
            quantity: 2
        });
        console.log('✅ Order Created:', order.id);
        console.log('   Total Price:', order.totalPrice);
        console.log('   Total Price:', order.totalPrice);
        console.log('   Discount:', order.discountAmount);
        console.log('🧪 Testing Confirmation...');
        try {
            await confirmationService.confirmOrder({
                orderId: order.id,
                paymentMethod: database_1.PaymentMethod.CASH,
                paidAmount: 999
            });
            console.error('❌ Failed to catch wrong amount error');
        }
        catch (e) {
            if (e.message.includes('does not match order total')) {
                console.log('✅ Correctly caught wrong amount error');
            }
            else {
                console.error('❌ Unexpected error:', e.message);
            }
        }
        const confirmed = await confirmationService.confirmOrder({
            orderId: order.id,
            paymentMethod: database_1.PaymentMethod.CASH,
            paidAmount: order.totalPrice.toNumber()
        });
        console.log('✅ Order Confirmed. Status:', confirmed.status);
        try {
            await confirmationService.confirmOrder({
                orderId: order.id,
                paymentMethod: database_1.PaymentMethod.CASH,
                paidAmount: order.totalPrice.toNumber()
            });
            console.error('❌ Failed to catch double confirmation error');
        }
        catch (e) {
            if (e.message.includes('Order cannot be confirmed')) {
                console.log('✅ Correctly caught double confirmation error');
            }
            else {
                console.error('❌ Unexpected error:', e.message);
            }
        }
        console.log('🧪 Testing Delivery...');
        let agent = await prisma.deliveryAgent.findFirst({ where: { sellerId: seller.id } });
        if (!agent) {
            agent = await prisma.deliveryAgent.create({
                data: {
                    sellerId: seller.id,
                    name: 'Test Driver',
                    phone: '+998901234567'
                }
            });
        }
        const delivery = await deliveryService.deliverOrder({
            orderId: order.id,
            deliveryAgentId: agent.id,
            bottlesDelivered: 2,
            bottlesReturned: 1
        });
        console.log('✅ Order Delivered. Status:', delivery.status);
        const updatedSub = await prisma.subscription.findUnique({
            where: { id: sub.id },
            include: { depositAccount: true, bottleBalance: true }
        });
        console.log('   Bottles Delivered Total:', (_a = updatedSub === null || updatedSub === void 0 ? void 0 : updatedSub.bottleBalance) === null || _a === void 0 ? void 0 : _a.totalBottlesDelivered);
        console.log('   Bottles Given:', (_b = updatedSub === null || updatedSub === void 0 ? void 0 : updatedSub.depositAccount) === null || _b === void 0 ? void 0 : _b.bottlesGiven);
        console.log('   Bottles Returned:', (_c = updatedSub === null || updatedSub === void 0 ? void 0 : updatedSub.depositAccount) === null || _c === void 0 ? void 0 : _c.bottlesReturned);
        console.log('   Total Deposit Paid:', (_d = updatedSub === null || updatedSub === void 0 ? void 0 : updatedSub.depositAccount) === null || _d === void 0 ? void 0 : _d.totalDepositPaid);
        try {
            await deliveryService.deliverOrder({
                orderId: order.id,
                deliveryAgentId: agent.id,
                bottlesDelivered: 2,
                bottlesReturned: 2
            });
            console.error('❌ Failed to catch double delivery error');
        }
        catch (e) {
            if (e.message.includes('must be CONFIRMED')) {
                console.log('✅ Correctly caught double delivery error');
            }
            else {
                console.error('❌ Unexpected error:', e.message);
            }
        }
        console.log('🧪 Testing Insufficient Balance...');
        try {
            await ordersService.createOrder({
                subscriptionId: sub.id,
                productId: product.id,
                quantity: 101
            });
            console.error('❌ Failed to catch insufficient balance error');
        }
        catch (e) {
            if (e.message.includes('Insufficient bottle balance')) {
                console.log('✅ Correctly caught balance error');
            }
            else {
                console.error('❌ Unexpected error:', e.message);
            }
        }
        console.log('🧪 Testing Inactive Subscription...');
        await prisma.subscription.update({
            where: { id: sub.id },
            data: { status: database_1.SubscriptionStatus.CANCELLED }
        });
        try {
            await ordersService.createOrder({
                subscriptionId: sub.id,
                productId: product.id,
                quantity: 1
            });
            console.error('❌ Failed to catch inactive subscription error');
        }
        catch (e) {
            if (e.message.includes('Subscription is not active')) {
                console.log('✅ Correctly caught inactive error');
            }
            else {
                console.error('❌ Unexpected error:', e.message);
            }
        }
        console.log('🧪 Testing Deposit Settlement...');
        await prisma.depositAccount.update({
            where: { subscriptionId: sub.id },
            data: { totalDepositPaid: 100000 }
        });
        await prisma.subscription.update({
            where: { id: sub.id },
            data: { status: database_1.SubscriptionStatus.SELLER_APPROVED }
        });
        const settlementSub = await settlementService.settleDeposit(sub.id);
        console.log('✅ Subscription Settled. New Status:', settlementSub.status);
        const refunds = await prisma.refund.findMany({
            where: { payment: { order: { subscriptionId: sub.id } } }
        });
        console.log('   Refunds found:', refunds.length);
        if (refunds.length > 0) {
            console.log('   Refund Amount:', refunds[0].amount);
        }
        else {
            console.error('❌ No refund created!');
        }
    }
    catch (e) {
        console.error('❌ Verification Failed:', e);
    }
    finally {
        await app.close();
    }
}
bootstrap();
//# sourceMappingURL=verify-orders.js.map