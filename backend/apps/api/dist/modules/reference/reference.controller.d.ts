import { ReferenceService } from './reference.service';
export declare class ReferenceController {
    private readonly referenceService;
    constructor(referenceService: ReferenceService);
    getRegions(): Promise<{
        id: number;
        soatoId: number;
        nameUz: string | null;
        nameRu: string | null;
        nameOz: string | null;
    }[]>;
    getDistricts(regionId: string): Promise<{
        id: number;
        regionId: number;
        soatoId: number;
        nameUz: string | null;
        nameRu: string | null;
        nameOz: string | null;
    }[]>;
}
