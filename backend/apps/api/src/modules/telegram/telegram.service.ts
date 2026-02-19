import { Injectable, Logger } from '@nestjs/common';
import { config } from '@repo/config';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private readonly botToken = config.TELEGRAM_BOT_TOKEN;

  async sendMessage(chatId: string, text: string) {
    if (!this.botToken) {
        this.logger.warn('TELEGRAM_BOT_TOKEN not set, cannot send message');
        return;
    }

    try {
        const response = await fetch(`https://api.telegram.org/bot${this.botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: chatId, text }),
        });
        
        const data = await response.json();
        if (!data.ok) {
            this.logger.error(`Failed to send telegram message: ${data.description}`);
        }
    } catch (error) {
        this.logger.error('Error sending telegram message', error);
    }
  }
}
