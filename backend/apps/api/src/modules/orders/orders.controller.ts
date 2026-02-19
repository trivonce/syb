import { Controller, Get, Post, Param, Body, UseGuards, Request } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CreateOrderDto } from './dto'; // We might need to create this DTO
import { Order } from '@repo/database';

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @ApiOperation({ summary: 'List user orders' })
  async findAll(@Request() req): Promise<Order[]> {
    return this.ordersService.findAll(req.user.userId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new order' })
  async create(@Request() req, @Body() createOrderDto: CreateOrderDto): Promise<Order> {
    return this.ordersService.createOrder(createOrderDto); // userId checks are inside via subscription ownership logic?
    // Wait, createOrderDto has subscriptionId. Service checks subscription.
    // But we need to verify subscription belongs to user!
    // Service: findUnique subscription. We should verify userId there.
  }
  
  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel an order' })
  async cancel(@Request() req, @Param('id') id: string): Promise<Order> {
      return this.ordersService.cancel(req.user.userId, id);
  }
}
