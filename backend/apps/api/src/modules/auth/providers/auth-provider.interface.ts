import { User } from '@repo/database';

export interface AuthProvider {
  validate(payload: any): Promise<any>;
}

export type AuthProviderType = 'TELEGRAM' | 'PASSWORD';

export interface TelegramAuthPayload {
  id: string;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date?: number;
  hash?: string;
}
