import { PrismaClient, OrderStatus, PaymentMethod, DeliveryStatus, Prisma, SubscriptionStatus, WaterSourceType, SellerContactType, SellerMediaType } from '@prisma/client';
import { readFile } from 'fs/promises';
import { join, dirname } from 'path';


const prisma = new PrismaClient();



// Helper to get random item from array
const random = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
// Helper to get random number between min and max
const randomInt = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;

export async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Regions & Districts
  console.log('📍 Seeding regions & districts...');
  const regionsPath = join(__dirname, '../src/shared/reference-data/regions.json');
  const districtsPath = join(__dirname, '../src/shared/reference-data/districts.json');

  try {
    const regionsRaw = (await readFile(regionsPath, 'utf-8')).replace(/^\uFEFF/, '');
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

    const districtsRaw = (await readFile(districtsPath, 'utf-8')).replace(/^\uFEFF/, '');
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
  } catch (e) {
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
          waterSource: WaterSourceType.UNDERGROUND,
          deliveryFee: new Prisma.Decimal(s.deliveryFee),
          commissionPercentage: new Prisma.Decimal(s.commission),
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
          latitude: new Prisma.Decimal(41.2995),
          longitude: new Prisma.Decimal(69.2401),
          region: 'Tashkent',
          city: 'Tashkent',
          address: 'Main Warehouse',
          isMainLocation: true
        }
      });
    }

    // Region
    // Find Tashkent region ID (assuming it exists from previous step)
    // In reference data, Tashkent city might have a specific ID or name.
    // Let's try to find by name.
    const tashkentRegion = await prisma.region.findFirst({
        where: { OR: [{ nameUz: { contains: 'Toshkent' } }, { nameRu: { contains: 'Ташкент' } }] }
    });

    if (tashkentRegion) {
        const reg = await prisma.sellerRegion.findFirst({ where: { sellerId: seller.id } });
        if (!reg) {
            await prisma.sellerRegion.create({
                data: { sellerId: seller.id, regionId: tashkentRegion.id }
            });
        }
        
        // Add random districts to sellers for testing
        // Get some districts in this region
        const districtList = await prisma.district.findMany({ where: { regionId: tashkentRegion.id }, take: 5 });
        if (districtList.length > 0) {
            const numDistricts = randomInt(1, 3);
             for(let i=0; i<numDistricts; i++) {
                 const d = random(districtList);
                 const exists = await prisma.sellerDistrict.findFirst({ where: { sellerId: seller.id, districtId: d.id }});
                 if (!exists) {
                     await prisma.sellerDistrict.create({
                         data: { sellerId: seller.id, districtId: d.id }
                     });
                 }
             }
        }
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
            volume: new Prisma.Decimal(volume),
            pricePerBottle: new Prisma.Decimal(price),
            depositPerBottle: new Prisma.Decimal(30000),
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
      // Find a valid region/district
      const tashkent = await prisma.region.findFirst({
        where: { OR: [{ nameUz: { contains: 'Toshkent' } }, { nameRu: { contains: 'Ташкент' } }] }
      });
      
      let regionId = tashkent?.id;
      let districtId: number | undefined;

      if (regionId) {
          const dist = await prisma.district.findFirst({ where: { regionId } });
          districtId = dist?.id;
      }

      await prisma.userAddress.create({
        data: {
          userId: user.id,
          regionId: regionId,
          districtId: districtId,
          address: `Street ${u.name}, House ${randomInt(1, 100)}`,
          isDefault: true,
          latitude: new Prisma.Decimal(41.3),
          longitude: new Prisma.Decimal(69.2)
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
          status: SubscriptionStatus.ACTIVE,
          label: 'Main Subscription'
        }
      });
    }

    // Create random history orders
    const products = await prisma.product.findMany({ where: { sellerId: seller.id } });
    if (products.length === 0) continue;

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
        const status = random([OrderStatus.CONFIRMED, OrderStatus.DELIVERED, OrderStatus.CANCELLED]);
        
        const order = await prisma.order.create({
          data: {
            subscriptionId: sub.id,
            status: status,
            totalPrice: new Prisma.Decimal(total),
            deliveryFee: new Prisma.Decimal(delFee),
            discountAmount: new Prisma.Decimal(0),
            bottlesDelivered: status === OrderStatus.DELIVERED ? qty : 0,
            depositCharged: new Prisma.Decimal(0),
            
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
        if (agent && (status === OrderStatus.CONFIRMED || status === OrderStatus.DELIVERED)) {
           await prisma.delivery.create({
             data: {
               orderId: order.id,
               deliveryAgentId: agent.id,
               status: status === OrderStatus.DELIVERED ? DeliveryStatus.DELIVERED : DeliveryStatus.PENDING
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
