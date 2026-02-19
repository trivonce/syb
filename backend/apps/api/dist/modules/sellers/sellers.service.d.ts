import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Seller } from '@repo/database';
export declare class SellersService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(query?: {
        regionId?: number;
        districtId?: number;
    }): Promise<Seller[]>;
    findOne(id: string): Promise<Seller | null>;
}
