import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { User, AuthProviderType, UserAddress } from '@repo/database';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByTelegramId(telegramId: string): Promise<User | null> {
    const account = await this.prisma.telegramAccount.findUnique({
      where: { telegramId },
      include: { user: true },
    });
    return account?.user || null;
  }

  async findByPhone(phoneNumber: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { phoneNumber } });
  }

  async createWithTelegram(data: {
    telegramId: string;
    username?: string;
    firstName?: string;
    lastName?: string;
    photoUrl?: string;
    phoneNumber?: string;
    language?: string;
  }): Promise<User> {
    // Transaction to ensure atomicity
    return this.prisma.$transaction(async (tx) => {
      // Create User
      const user = await tx.user.create({
        data: {
          phoneNumber: data.phoneNumber,
          language: data.language,
          name: [data.firstName, data.lastName].filter(Boolean).join(' ') || data.username,
        },
      });

      // Create AuthProvider
      await tx.authProvider.create({
        data: {
          type: 'TELEGRAM',
          externalId: data.telegramId,
          userId: user.id,
        },
      });

      // Create TelegramAccount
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

  async linkTelegramAccount(userId: string, data: {
    telegramId: string;
    username?: string;
    firstName?: string;
    lastName?: string;
    photoUrl?: string;
  }) {
      // Check if already linked
      const existing = await this.prisma.telegramAccount.findUnique({ where: { telegramId: data.telegramId }});
      if (existing) {
          throw new Error('Telegram account already linked to a user');
      }

      await this.prisma.$transaction([
          this.prisma.telegramAccount.create({
              data: {
                  ...data,
                  userId,
              }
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

  async findById(id: string): Promise<User | null> {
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

  async update(id: string, data: { name?: string; phoneNumber?: string; language?: string; regionId?: number; districtId?: number }): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async addAddress(userId: string, data: { address: string; districtId?: number; regionId?: number; latitude?: number; longitude?: number; isDefault?: boolean }): Promise<UserAddress> {
    return this.prisma.$transaction(async (tx) => {
      if (data.isDefault) {
        await tx.userAddress.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      return tx.userAddress.create({
        data: {
          ...data,
          userId,
        },
      });
    });
  }

  async removeAddress(userId: string, addressId: string) {
    return this.prisma.userAddress.deleteMany({
      where: {
        id: addressId,
        userId,
      },
    });
  }
}
