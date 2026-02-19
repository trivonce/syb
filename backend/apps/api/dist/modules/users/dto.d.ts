export declare class UpdateUserDto {
    name?: string;
    phoneNumber?: string;
    language?: string;
    regionId?: number;
    districtId?: number;
}
export declare class AddAddressDto {
    address: string;
    districtId?: number;
    regionId?: number;
    latitude?: number;
    longitude?: number;
    isDefault?: boolean;
}
