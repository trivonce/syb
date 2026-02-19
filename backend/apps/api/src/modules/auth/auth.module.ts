import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';
import { config } from '@repo/config';
import { PrismaModule } from '@/infrastructure/database/prisma.module';
import { UsersModule } from '@/modules/users/users.module';
import { TelegramWebAuthProvider } from './providers/telegram-web.provider';
import { TelegramBotAuthProvider } from './providers/telegram-bot.provider';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    PassportModule,
    JwtModule.register({
      secret: config.JWT_SECRET,
      signOptions: { expiresIn: '15m' }, // Short lived access token
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService, 
    JwtStrategy,
    TelegramWebAuthProvider,
    TelegramBotAuthProvider
  ],
  exports: [AuthService],
})
export class AuthModule {}
