import { JwtService } from '@nestjs/jwt';
import { RegisterDto, TelegramWebLoginDto } from './dto';
import { UsersService } from '@/modules/users/users.service';
import { TelegramWebAuthProvider } from './providers/telegram-web.provider';
import { TelegramBotAuthProvider } from './providers/telegram-bot.provider';
export declare class AuthService {
    private usersService;
    private jwtService;
    private telegramWebProvider;
    private telegramBotProvider;
    constructor(usersService: UsersService, jwtService: JwtService, telegramWebProvider: TelegramWebAuthProvider, telegramBotProvider: TelegramBotAuthProvider);
    validateUser(email: string, pass: string): Promise<any>;
    validateTelegramWeb(loginDto: TelegramWebLoginDto): Promise<{
        access_token: string;
        refresh_token: string;
    }>;
    loginByTelegramId(telegramId: string): Promise<{
        access_token: string;
        refresh_token: string;
    }>;
    validateTelegramBot(payload: {
        telegramId: string;
        phoneNumber: string;
        firstName?: string;
        lastName?: string;
        username?: string;
    }): Promise<{
        access_token: string;
        refresh_token: string;
    }>;
    login(user: any): Promise<{
        access_token: string;
        refresh_token: string;
    }>;
    register(data: RegisterDto): Promise<void>;
}
