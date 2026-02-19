import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ReferenceService } from './reference.service';

@ApiTags('reference')
@Controller('reference')
export class ReferenceController {
  constructor(private readonly referenceService: ReferenceService) {}

  @Get('regions')
  @ApiOperation({ summary: 'Get all regions' })
  async getRegions() {
    return this.referenceService.getRegions();
  }

  @Get('districts')
  @ApiOperation({ summary: 'Get districts by region' })
  async getDistricts(@Query('regionId') regionId: string) {
    return this.referenceService.getDistricts(Number(regionId));
  }
}
