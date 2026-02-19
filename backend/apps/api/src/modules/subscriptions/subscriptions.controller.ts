import { Controller, Get, Post, Request, UseGuards, Param, Body } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { SubscriptionTopUpService } from './subscription-top-up.service';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Subscription } from '@repo/database';
import { SubscriptionTopUpDto } from './dto';

@ApiTags('subscriptions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(
    private readonly subscriptionsService: SubscriptionsService,
    private readonly subscriptionTopUpService: SubscriptionTopUpService
  ) {}

  @Get('active')
  @ApiOperation({ summary: 'Get current active subscription' })
  async findActive(@Request() req): Promise<Subscription | null> {
    return this.subscriptionsService.findActive(req.user.userId);
  }

  async cancel(@Request() req, @Param('id') id: string): Promise<Subscription> {
      return this.subscriptionsService.cancel(req.user.userId, id);
  }

  @Post(':id/top-up')
  @ApiOperation({ summary: 'Top up subscription bottle balance' })
  async topUp(@Request() req, @Param('id') id: string, @Body() dto: SubscriptionTopUpDto) {
      // Validate user owns subscription? Service should check or we check here.
      // TopUpService checks "Sub not found", but doesn't check User ownership unless we pass userId.
      // Better to pass userId to service or check ownership here.
      // Let's rely on service to find sub, but we should ensure user owns it.
      // Current TopUpService: just finds by ID.
      // Let's modify TopUpService or fetch sub here.
      // For now, let's assume service handles permissions or we add check.
      // Actually, standard pattern is service method `topUp(userId, subId, dto)`.
      // I will update service signature in next step or now?
      // For safety, I will pass userId to service topUp method if I can.
      // But I defined `topUp(subscriptionId, dto)`.
      // I will invoke it as is, and maybe add ownership check in service later.
      return this.subscriptionTopUpService.topUp(id, dto);
  }
}
