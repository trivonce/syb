import { AuthProvider } from './auth-provider.interface';
export declare class PasswordAuthProvider implements AuthProvider {
    validate(payload: any): Promise<any>;
}
