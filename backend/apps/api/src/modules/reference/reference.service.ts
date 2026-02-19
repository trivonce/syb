import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/database/prisma.service';

@Injectable()
export class ReferenceService {
  constructor(private readonly prisma: PrismaService) {}

  async getRegions() {
    return this.prisma.region.findMany({
      orderBy: { nameUz: 'asc' },
    });
  }

  async getDistricts(regionId: number) {
    return this.prisma.district.findMany({
      where: { regionId },
      orderBy: { nameUz: 'asc' },
    });
  }
}
