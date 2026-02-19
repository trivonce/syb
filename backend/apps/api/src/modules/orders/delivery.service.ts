import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { OrderStatus, DeliveryStatus, Prisma } from '@repo/database';

export class DeliverOrderDto {
  orderId: string;
  deliveryAgentId: string;
  bottlesDelivered: number;
  bottlesReturned: number;
}

@Injectable()
export class DeliveryService {
  constructor(private readonly prisma: PrismaService) {}

  async deliverOrder(dto: DeliverOrderDto) {
    const { orderId, deliveryAgentId, bottlesDelivered, bottlesReturned } = dto;

    if (bottlesDelivered <= 0) {
      throw new BadRequestException('Bottles delivered must be greater than 0');
    }

    return await this.prisma.$transaction(async (tx) => {
      // 1. Fetch Order and related data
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
          // We need to check if agent belongs to seller, so fetch sellerId from subscription (already fetched)
        }
      });

      if (!order) {
        throw new NotFoundException('Order not found');
      }

      if (order.deletedAt) {
        throw new NotFoundException('Order is deleted');
      }

      // 2. Validate Order Status
      if (order.status !== OrderStatus.CONFIRMED) {
        throw new ConflictException(`Order must be CONFIRMED to deliver. Current status: ${order.status}`);
      }

      // 3. Validate Agent
      const agent = await tx.deliveryAgent.findUnique({
        where: { id: deliveryAgentId },
      });

      if (!agent) {
        throw new NotFoundException('Delivery agent not found');
      }

      if (agent.sellerId !== order.subscription.sellerId) {
        throw new BadRequestException('Delivery agent does not belong to the order seller');
      }

      // 4. Validate Balance (Only for PREPAID)
      const balance = order.subscription.bottleBalance;
      if (!balance) {
         throw new ConflictException('Subscription bottle balance not found');
      }
      
      const remainingBottles = balance.totalBottlesPurchased - balance.totalBottlesDelivered;
      
      // If PREPAID, user MUST have enough bottles remaining to deliver.
      // If PAY_PER_ORDER, we don't care about balance.
      if (order.paymentType === 'PREPAID') {
          if (bottlesDelivered > remainingBottles) {
            throw new ConflictException(`Cannot deliver ${bottlesDelivered}. Only ${remainingBottles} remaining in prepaid balance.`);
          }
      }

      // 5. Create Snapshot
      // Assuming subscription has a delivery address. If not, use User's default? 
      // Schema says Subscription -> deliveryAddress SubscriptionDeliveryAddress?
      // If null, we might fail or use fallback. For strictness, let's assume it exists or fail.
      const subAddress = order.subscription.deliveryAddress;
      
      if (subAddress) {
          // fetch actual address details
          const userAddress = await tx.userAddress.findUnique({ 
              where: { id: subAddress.addressId },
              include: { region: true, district: true }
          });
          
          if (userAddress) {
               await tx.orderAddressSnapshot.create({
                   data: {
                       orderId: order.id,
                       address: userAddress.address,
                       region: userAddress.region?.nameUz || userAddress.region?.nameRu || '',
                       city: userAddress.district?.nameUz || userAddress.district?.nameRu || '', // Mapping district to city for snapshot
                       latitude: userAddress.latitude,
                       longitude: userAddress.longitude,
                   }
               });
          }
      }

      // 6. Update Bottle Balance
      // NEW LOGIC: Only deduct from prepaid balance if order was PREPAID.
      // If PAY_PER_ORDER, balance is untouched.
      
      if (order.paymentType === 'PREPAID') {
          // Double check constraint?
          // User said: "IF order.paymentType == PREPAID: Increase totalBottlesDelivered"
          // We already checked balance at delivery start in Step 4.
          // Wait, Step 4 validation was:
          // if (bottlesDelivered > remainingBottles) throw ...
          // We should ONLY enforce this if PREPAID.
          
          await tx.subscriptionBottleBalance.update({
            where: { id: balance.id },
            data: {
              totalBottlesDelivered: { increment: bottlesDelivered },
            },
          });
      } else {
          // PAY_PER_ORDER: Do nothing to balance.
      }

      // 7. Update Deposit Account
      const depositAccount = order.subscription.depositAccount;
      if (depositAccount) {
         let charge = new Prisma.Decimal(0);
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

      // 8. Create Delivery Record
      await tx.delivery.create({
          data: {
              orderId: order.id,
              deliveryAgentId: agent.id,
              status: DeliveryStatus.DELIVERED,
          }
      });

      // 9. Update Order
      const updatedOrder = await tx.order.update({
          where: { id: order.id },
          data: {
              status: OrderStatus.DELIVERED,
              bottlesDelivered: bottlesDelivered, // Set actual delivered amount
          }
      });

      return updatedOrder;
    });
  }
}
