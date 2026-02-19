import { Controller, Get, Param, Query } from '@nestjs/common';
import { SellersService } from './sellers.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Seller } from '@repo/database';

@ApiTags('sellers')
@Controller('sellers')
export class SellersController {
  constructor(private readonly sellersService: SellersService) {}

  @Get()
  @ApiOperation({ summary: 'List all active sellers' })
  async findAll(@Query('regionId') regionId?: string, @Query('districtId') districtId?: string): Promise<Seller[]> {
    return this.sellersService.findAll({ 
      regionId: regionId ? Number(regionId) : undefined, 
      districtId: districtId ? Number(districtId) : undefined 
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get seller details' })
  async findOne(@Param('id') id: string): Promise<Seller | null> {
    return this.sellersService.findOne(id);
  }
}
