import { UsersService } from './users.service';
import { UpdateUserDto, AddAddressDto } from './dto';
import { UserAddress } from '@repo/database';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getMe(req: any): Promise<{
        name: string | null;
        id: string;
        email: string | null;
        phoneNumber: string | null;
        telegramId: string | null;
        password: string | null;
        language: string | null;
        isActive: boolean;
        role: import("@repo/database").$Enums.UserRole;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        regionId: number | null;
        districtId: number | null;
    }>;
    updateMe(req: any, updateDto: UpdateUserDto): Promise<{
        name: string | null;
        id: string;
        email: string | null;
        phoneNumber: string | null;
        telegramId: string | null;
        password: string | null;
        language: string | null;
        isActive: boolean;
        role: import("@repo/database").$Enums.UserRole;
        deletedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
        regionId: number | null;
        districtId: number | null;
    }>;
    addAddress(req: any, addressDto: AddAddressDto): Promise<UserAddress>;
    removeAddress(req: any, id: string): Promise<import("@repo/database").Prisma.BatchPayload>;
}
