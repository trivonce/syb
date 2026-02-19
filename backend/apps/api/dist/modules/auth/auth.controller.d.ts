import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, TelegramWebLoginDto, TelegramBotLoginDto, TelegramIdLoginDto } from './dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto): Promise<{
        access_token: string;
        refresh_token: string;
    }>;
    register(registerDto: RegisterDto): Promise<void>;
    loginTelegramWeb(telegramDto: TelegramWebLoginDto): Promise<{
        access_token: string;
        refresh_token: string;
    }>;
    loginTelegramBot(telegramDto: TelegramBotLoginDto): Promise<{
        access_token: string;
        refresh_token: string;
    }>;
    loginTelegramId(loginDto: TelegramIdLoginDto): Promise<{
        access_token: string;
        refresh_token: string;
    }>;
    getProfile(req: any): any;
}
