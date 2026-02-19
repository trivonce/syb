import { SellersService } from './sellers.service';
import { Seller } from '@repo/database';
export declare class SellersController {
    private readonly sellersService;
    constructor(sellersService: SellersService);
    findAll(regionId?: string, districtId?: string): Promise<Seller[]>;
    findOne(id: string): Promise<Seller | null>;
}
