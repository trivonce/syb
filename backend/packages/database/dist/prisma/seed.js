"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.main = main;
const client_1 = require("@prisma/client");
const promises_1 = require("fs/promises");
const path_1 = require("path");
const prisma = new client_1.PrismaClient();
// Helper to get random item from array
const random = (arr) => arr[Math.floor(Math.random() * arr.length)];
// Helper to get random number between min and max
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
async function main() {
    console.log('🌱 Starting database seed...');
    // 1. Regions & Districts
    console.log('📍 Seeding regions & districts...');
    const regionsPath = (0, path_1.join)(__dirname, '../src/shared/reference-data/regions.json');
    const districtsPath = (0, path_1.join)(__dirname, '../src/shared/reference-data/districts.json');
    try {
        const regionsRaw = (await (0, promises_1.readFile)(regionsPath, 'utf-8')).replace(/^\uFEFF/, '');
        const regionsData = JSON.parse(regionsRaw);
        for (const region of regionsData) {
            await prisma.region.upsert({
                where: { id: region.id },
                update: {},
                create: {
                    id: region.id,
                    soatoId: region.soato_id,
                    nameUz: region.name_uz,
                    nameRu: region.name_ru,
                    nameOz: region.name_oz,
                },
            });
        }
        const districtsRaw = (await (0, promises_1.readFile)(districtsPath, 'utf-8')).replace(/^\uFEFF/, '');
        const districtsData = JSON.parse(districtsRaw);
        for (const district of districtsData) {
            const regionExists = await prisma.region.findUnique({ where: { id: district.region_id } });
            if (regionExists) {
                await prisma.district.upsert({
                    where: { id: district.id },
                    update: {},
                    create: {
                        id: district.id,
                        soatoId: district.soato_id,
                        nameUz: district.name_uz,
                        nameRu: district.name_ru,
                        nameOz: district.name_oz,
                        region: { connect: { id: district.region_id } }
                    },
                });
            }
        }
    }
    catch (e) {
        console.warn('⚠️  Reference data files missing or invalid, skipping...', e);
    }
    // 2. Sellers
    console.log('🏢 Seeding sellers...');
    const sellersData = [
        { name: 'Tashkent Water', commission: 10, deliveryFee: 10000 },
        { name: 'Pure Life', commission: 12, deliveryFee: 8000 },
        { name: 'Aqua 24', commission: 8, deliveryFee: 12000 },
    ];
    const createdSellers = [];
    for (const s of sellersData) {
        let seller = await prisma.seller.findFirst({ where: { name: s.name } });
        if (!seller) {
            seller = await prisma.seller.create({
                data: {
                    name: s.name,
                    waterSource: client_1.WaterSourceType.UNDERGROUND,
                    deliveryFee: new client_1.Prisma.Decimal(s.deliveryFee),
                    commissionPercentage: new client_1.Prisma.Decimal(s.commission),
                    isActive: true
                }
            });
        }
        createdSellers.push(seller);
        // Location
        const loc = await prisma.sellerLocation.findFirst({ where: { sellerId: seller.id } });
        if (!loc) {
            await prisma.sellerLocation.create({
                data: {
                    sellerId: seller.id,
                    latitude: new client_1.Prisma.Decimal(41.2995),
                    longitude: new client_1.Prisma.Decimal(69.2401),
                    region: 'Tashkent',
                    city: 'Tashkent',
                    address: 'Main Warehouse',
                    isMainLocation: true
                }
            });
        }
        // Region
        const reg = await prisma.sellerRegion.findFirst({ where: { sellerId: seller.id } });
        if (!reg) {
            await prisma.sellerRegion.create({
                data: { sellerId: seller.id, name: 'Tashkent' }
            });
        }
        // Agent
        const agent = await prisma.deliveryAgent.findFirst({ where: { sellerId: seller.id } });
        if (!agent) {
            await prisma.deliveryAgent.create({
                data: {
                    sellerId: seller.id,
                    name: `${s.name} Driver`,
                    phone: '+998900000000'
                }
            });
        }
        // Products
        const existingProducts = await prisma.product.count({ where: { sellerId: seller.id } });
        if (existingProducts < 5) {
            for (let i = 0; i < randomInt(5, 8); i++) {
                const volume = randomInt(18, 20);
                const price = randomInt(15, 25) * 1000;
                await prisma.product.create({
                    data: {
                        sellerId: seller.id,
                        name: `${s.name} ${volume}L Water`,
                        volume: new client_1.Prisma.Decimal(volume),
                        pricePerBottle: new client_1.Prisma.Decimal(price),
                        depositPerBottle: new client_1.Prisma.Decimal(30000),
                        isActive: true
                    }
                });
            }
        }
    }
    // 3. Users
    console.log('👤 Seeding users...');
    const usersData = [
        { phone: '+998901234567', name: 'Alisher Navoi', tgId: '111111' },
        { phone: '+998909876543', name: 'Bobur', tgId: '222222' },
        { phone: '+998900001111', name: 'Temur', tgId: '333333' },
        { phone: '+998902223333', name: 'Ulugbek', tgId: '444444' },
        { phone: '+998904445555', name: 'Ibn Sina', tgId: '555555' },
    ];
    const createdUsers = [];
    for (const u of usersData) {
        let user = await prisma.user.findUnique({ where: { phoneNumber: u.phone } });
        if (!user) {
            user = await prisma.user.create({
                data: {
                    phoneNumber: u.phone,
                    name: u.name,
                    telegramId: u.tgId,
                    language: 'uz',
                    role: 'USER'
                }
            });
        }
        createdUsers.push(user);
        // Address
        const addrCount = await prisma.userAddress.count({ where: { userId: user.id } });
        if (addrCount === 0) {
            await prisma.userAddress.create({
                data: {
                    userId: user.id,
                    region: 'Tashkent',
                    city: 'Tashkent',
                    address: `Street ${u.name}, House ${randomInt(1, 100)}`,
                    isDefault: true,
                    latitude: new client_1.Prisma.Decimal(41.3),
                    longitude: new client_1.Prisma.Decimal(69.2)
                }
            });
        }
    }
    // 4. Subscriptions & Orders
    console.log('📦 Seeding orders...');
    for (const user of createdUsers) {
        // Each user subscribes to a random seller
        const seller = random(createdSellers);
        // Check/Create subscription
        let sub = await prisma.subscription.findFirst({
            where: { userId: user.id, sellerId: seller.id }
        });
        if (!sub) {
            sub = await prisma.subscription.create({
                data: {
                    userId: user.id,
                    sellerId: seller.id,
                    status: client_1.SubscriptionStatus.ACTIVE,
                    label: 'Main Subscription'
                }
            });
        }
        // Create random history orders
        const products = await prisma.product.findMany({ where: { sellerId: seller.id } });
        if (products.length === 0)
            continue;
        const ordersCount = await prisma.order.count({ where: { subscriptionId: sub.id } });
        if (ordersCount < 3) {
            const agent = await prisma.deliveryAgent.findFirst({ where: { sellerId: seller.id } });
            const address = await prisma.userAddress.findFirst({ where: { userId: user.id } });
            for (let i = 0; i < randomInt(2, 5); i++) {
                const prod = random(products);
                const qty = randomInt(1, 4);
                const price = prod.pricePerBottle.toNumber(); // number for calc
                const goodsTotal = price * qty;
                const delFee = seller.deliveryFee.toNumber();
                const total = goodsTotal + delFee;
                // Random status
                const status = random([client_1.OrderStatus.CONFIRMED, client_1.OrderStatus.DELIVERED, client_1.OrderStatus.CANCELLED]);
                const order = await prisma.order.create({
                    data: {
                        subscriptionId: sub.id,
                        status: status,
                        totalPrice: new client_1.Prisma.Decimal(total),
                        deliveryFee: new client_1.Prisma.Decimal(delFee),
                        discountAmount: new client_1.Prisma.Decimal(0),
                        bottlesDelivered: status === client_1.OrderStatus.DELIVERED ? qty : 0,
                        depositCharged: new client_1.Prisma.Decimal(0),
                        items: {
                            create: {
                                productId: prod.id,
                                quantity: qty,
                                price: prod.pricePerBottle
                            }
                        }
                    }
                });
                // Address Snapshot
                if (address) {
                    await prisma.orderAddressSnapshot.create({
                        data: {
                            orderId: order.id,
                            region: address.region,
                            city: address.city,
                            address: address.address,
                            latitude: address.latitude,
                            longitude: address.longitude
                        }
                    });
                }
                // Delivery
                if (agent && (status === client_1.OrderStatus.CONFIRMED || status === client_1.OrderStatus.DELIVERED)) {
                    await prisma.delivery.create({
                        data: {
                            orderId: order.id,
                            deliveryAgentId: agent.id,
                            status: status === client_1.OrderStatus.DELIVERED ? client_1.DeliveryStatus.DELIVERED : client_1.DeliveryStatus.PENDING
                        }
                    });
                }
            }
        }
    }
    console.log('🎉 Database seed completed!');
}
main()
    .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
