import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Seller } from '@repo/database';

@Injectable()
export class SellersService {
  constructor(private prisma: PrismaService) {}

  async findAll(query?: { regionId?: number; districtId?: number }): Promise<Seller[]> {
    const where: any = { isActive: true };

    if (query?.districtId) {
        // Find sellers who serve this district explicitly OR serve the region without district restriction
        // But simpler logic:
        // A seller serves a user if:
        // 1. Has SellerDistrict matching districtId
        // 2. OR Has SellerRegion matching regionId AND NO SellerDistricts in that region (assuming it means "whole region")
        // Prisma filtering for this "OR" condition across unrelated tables is tricky.
        
        // Let's use OR:
        where.OR = [
            { districts: { some: { districtId: query.districtId } } },
            { 
              AND: [
                { regions: { some: { regionId: query.regionId } } },
                { districts: { none: { district: { regionId: query.regionId } } } } // If seller has ANY district in this region, then they DON'T serve the whole region.
              ]
            }
        ];
        // Wait, "districts: { none: ... }" checks if they have NO districts at all in that region.
        // If they have districts in that region, they only serve those.
        // If they have NO districts in that region, they serve the whole region (if they have the region).
    } else if (query?.regionId) {
        // If only region is selected, show sellers who serve that region (fully or partially)
        where.regions = { some: { regionId: query.regionId } };
    }

    return this.prisma.seller.findMany({
      where,
      include: {
        locations: true,
        regions: true,
        districts: true,
        media: true,
        products: true,
        discountRules: {
          where: { isActive: true }
        },
      }
    });
  }

  async findOne(id: string): Promise<Seller | null> {
    return this.prisma.seller.findUnique({
      where: { id },
      include: {
        locations: true,
        regions: true,
        products: {
          where: { isActive: true }
        },
        discountRules: {
          where: { isActive: true },
          include: {
            giftRules: {
              include: { gift: true }
            }
          }
        },
        media: true,
        certificates: true,
        contacts: true,
      }
    });
  }
}
