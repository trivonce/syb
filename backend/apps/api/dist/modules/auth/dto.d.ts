export declare class LoginDto {
    email: string;
    password: string;
}
export declare class RegisterDto {
    email: string;
    password: string;
    name?: string;
}
export declare class TelegramWebLoginDto {
    initData: string;
}
export declare class TelegramIdLoginDto {
    telegramId: string;
}
export declare class TelegramBotLoginDto {
    telegramId: string;
    phoneNumber: string;
    firstName?: string;
    lastName?: string;
    username?: string;
}
