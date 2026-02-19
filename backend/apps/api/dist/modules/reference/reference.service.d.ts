import { PrismaService } from '@/infrastructure/database/prisma.service';
export declare class ReferenceService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getRegions(): Promise<{
        id: number;
        soatoId: number;
        nameUz: string | null;
        nameRu: string | null;
        nameOz: string | null;
    }[]>;
    getDistricts(regionId: number): Promise<{
        id: number;
        regionId: number;
        soatoId: number;
        nameUz: string | null;
        nameRu: string | null;
        nameOz: string | null;
    }[]>;
}
