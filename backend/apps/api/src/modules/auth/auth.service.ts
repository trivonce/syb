import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto, RegisterDto, TelegramWebLoginDto } from './dto';
import { UsersService } from '@/modules/users/users.service';
import { TelegramWebAuthProvider } from './providers/telegram-web.provider';
import { TelegramBotAuthProvider } from './providers/telegram-bot.provider';
import { TelegramAuthPayload } from './providers/auth-provider.interface';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private telegramWebProvider: TelegramWebAuthProvider,
    private telegramBotProvider: TelegramBotAuthProvider,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    // Basic password auth stub - can be expanded
    // For now we don't have a direct method to find by email in UsersService, let's implement finding by email if needed,
    // or use prisma via UsersService if we expose it, but better to add findByEmail to UsersService.
    // Since existing auth logic used email, we probably should keep it or refactor.
    // The prompt says "PasswordAuthProvider (stub, optional)".
    return null; 
  }

  async validateTelegramWeb(loginDto: TelegramWebLoginDto) {
    const verified = await this.telegramWebProvider.validate(loginDto);
    let user = await this.usersService.findByTelegramId(verified.id);
    
    if (!user) {
      user = await this.usersService.createWithTelegram({
        telegramId: verified.id,
        username: verified.username,
        firstName: verified.first_name,
        lastName: verified.last_name,
        photoUrl: verified.photo_url,
      });
    }

    return this.login(user);
  }

  async loginByTelegramId(telegramId: string) {
      const user = await this.usersService.findByTelegramId(telegramId);
      if (!user) {
          throw new UnauthorizedException('User not found');
      }
      return this.login(user);
  }

  async validateTelegramBot(payload: { telegramId: string; phoneNumber: string; firstName?: string; lastName?: string; username?: string }) {
      const verified = await this.telegramBotProvider.validate(payload);
      
      let user = await this.usersService.findByTelegramId(verified.telegramId);

      if (!user) {
          // Try finding by phone if available
          if (verified.phoneNumber) {
              const userByPhone = await this.usersService.findByPhone(verified.phoneNumber);
              if (userByPhone) {
                  // Link
                  await this.usersService.linkTelegramAccount(userByPhone.id, {
                      telegramId: verified.telegramId,
                      username: verified.username,
                      firstName: verified.firstName,
                      lastName: verified.lastName
                  });
                  return this.login(userByPhone);
              }
          }

          // Create new
          user = await this.usersService.createWithTelegram({
              telegramId: verified.telegramId,
              phoneNumber: verified.phoneNumber,
              firstName: verified.firstName,
              lastName: verified.lastName,
              username: verified.username
          });
      }

      return this.login(user);
  }

  async login(user: any) {
    const payload = { 
        username: user.email || user.phoneNumber || user.id, 
        sub: user.id, 
        role: user.role 
    };
    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
    };
  }

  // Deprecated or optional password register
  async register(data: RegisterDto) {
    // This would need to be updated to use UsersService and PasswordProvider
    throw new UnauthorizedException('Not implemented');
  }
}
