import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, createHmac } from 'crypto';
import { AuthProvider, TelegramAuthPayload } from './auth-provider.interface';
import { config } from '@repo/config';

@Injectable()
export class TelegramWebAuthProvider implements AuthProvider {
  constructor() {}

  async validate(payload: any): Promise<TelegramAuthPayload> {
    const { initData } = payload;
    
    if (!initData) {
       // Fallback to old logic if needed, or throw error
       // The DTO now requires initData, so we expect it.
       // But let's check if it's the old payload type?
       // The DTO was changed to only have initData.
       throw new UnauthorizedException('Missing initData');
    }

    if (!config.TELEGRAM_BOT_TOKEN) {
      throw new UnauthorizedException('Missing bot token configuration');
    }

    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');
    
    if (!hash) {
        throw new UnauthorizedException('Missing hash');
    }

    urlParams.delete('hash');
    
    const keys = Array.from(urlParams.keys()).sort();
    const dataCheckString = keys.map(key => `${key}=${urlParams.get(key)}`).join('\n');

    const secretKey = createHmac('sha256', 'WebAppData')
      .update(config.TELEGRAM_BOT_TOKEN)
      .digest();

    const calculatedHash = createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    if (calculatedHash !== hash) {
      throw new UnauthorizedException('Data integrity check failed');
    }

    const authDate = urlParams.get('auth_date');
    if (authDate) {
        const authDateNum = Number(authDate);
        const now = Math.floor(Date.now() / 1000);
        if (now - authDateNum > 86400) {
            throw new UnauthorizedException('Auth date expired');
        }
    }

    const userStr = urlParams.get('user');
    if (!userStr) throw new UnauthorizedException('Missing user data');
    const user = JSON.parse(userStr);

    return {
        id: user.id.toString(),
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username,
        photo_url: user.photo_url,
        auth_date: authDate ? Number(authDate) : undefined,
        hash
    };
  }
}
