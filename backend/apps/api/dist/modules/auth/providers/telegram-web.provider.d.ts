import { AuthProvider, TelegramAuthPayload } from './auth-provider.interface';
export declare class TelegramWebAuthProvider implements AuthProvider {
    constructor();
    validate(payload: any): Promise<TelegramAuthPayload>;
}
