import { AuthProvider } from './auth-provider.interface';
export declare class TelegramBotAuthProvider implements AuthProvider {
    validate(payload: any): Promise<any>;
}
