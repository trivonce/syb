import { Controller, Post, Body, UseGuards, Get, Request, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { LoginDto, RegisterDto, TelegramWebLoginDto, TelegramBotLoginDto, TelegramIdLoginDto } from './dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login user' })
  async login(@Body() loginDto: LoginDto) {
    const user = await this.authService.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.authService.login(user);
  }

  @Post('register')
  @ApiOperation({ summary: 'Register new user' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('telegram/web')
  @ApiOperation({ summary: 'Login via Telegram Web App' })
  async loginTelegramWeb(@Body() telegramDto: TelegramWebLoginDto) {
    return this.authService.validateTelegramWeb(telegramDto);
  }

  @Post('telegram/bot')
  @ApiOperation({ summary: 'Login via Telegram Bot' })
  async loginTelegramBot(@Body() telegramDto: TelegramBotLoginDto) {
    return this.authService.validateTelegramBot(telegramDto);
  }

  @Post('telegram/id')
  @ApiOperation({ summary: 'Login via Telegram ID (Fallback)' })
  async loginTelegramId(@Body() loginDto: TelegramIdLoginDto) {
    return this.authService.loginByTelegramId(loginDto.telegramId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;
  }
}
