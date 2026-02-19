import { PrismaService } from '@/infrastructure/database/prisma.service';
import { User, UserAddress } from '@repo/database';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findByTelegramId(telegramId: string): Promise<User | null>;
    findByPhone(phoneNumber: string): Promise<User | null>;
    createWithTelegram(data: {
        telegramId: string;
        username?: string;
        firstName?: string;
        lastName?: string;
        photoUrl?: string;
        phoneNumber?: string;
        language?: string;
    }): Promise<User>;
    linkTelegramAccount(userId: string, data: {
        telegramId: string;
        username?: string;
        firstName?: string;
        lastName?: string;
        photoUrl?: string;
    }): Promise<void>;
    findById(id: string): Promise<User | null>;
    update(id: string, data: {
        name?: string;
        phoneNumber?: string;
        language?: string;
        regionId?: number;
        districtId?: number;
    }): Promise<User>;
    addAddress(userId: string, data: {
        address: string;
        districtId?: number;
        regionId?: number;
        latitude?: number;
        longitude?: number;
        isDefault?: boolean;
    }): Promise<UserAddress>;
    removeAddress(userId: string, addressId: string): Promise<import("@repo/database").Prisma.BatchPayload>;
}
