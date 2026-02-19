import { Injectable } from '@nestjs/common';
import { AuthProvider } from './auth-provider.interface';

@Injectable()
export class PasswordAuthProvider implements AuthProvider {
  async validate(payload: any): Promise<any> {
    throw new Error('Method not implemented.');
  }
}
