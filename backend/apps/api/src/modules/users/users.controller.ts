import { Controller, Get, Patch, Post, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UpdateUserDto, AddAddressDto } from './dto';
import { UserAddress } from '@repo/database';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  async getMe(@Request() req) {
    return this.usersService.findById(req.user.userId);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  async updateMe(@Request() req, @Body() updateDto: UpdateUserDto) {
    return this.usersService.update(req.user.userId, updateDto);
  }

  @Post('me/addresses')
  @ApiOperation({ summary: 'Add a new address' })
  async addAddress(@Request() req, @Body() addressDto: AddAddressDto): Promise<UserAddress> {
    return this.usersService.addAddress(req.user.userId, addressDto);
  }

  @Delete('me/addresses/:id')
  @ApiOperation({ summary: 'Remove an address' })
  async removeAddress(@Request() req, @Param('id') id: string) {
    return this.usersService.removeAddress(req.user.userId, id);
  }
}
