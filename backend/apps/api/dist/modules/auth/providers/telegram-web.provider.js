"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramWebAuthProvider = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const config_1 = require("@repo/config");
let TelegramWebAuthProvider = class TelegramWebAuthProvider {
    constructor() { }
    async validate(payload) {
        const { initData } = payload;
        if (!initData) {
            throw new common_1.UnauthorizedException('Missing initData');
        }
        if (!config_1.config.TELEGRAM_BOT_TOKEN) {
            throw new common_1.UnauthorizedException('Missing bot token configuration');
        }
        const urlParams = new URLSearchParams(initData);
        const hash = urlParams.get('hash');
        if (!hash) {
            throw new common_1.UnauthorizedException('Missing hash');
        }
        urlParams.delete('hash');
        const keys = Array.from(urlParams.keys()).sort();
        const dataCheckString = keys.map(key => `${key}=${urlParams.get(key)}`).join('\n');
        const secretKey = (0, crypto_1.createHmac)('sha256', 'WebAppData')
            .update(config_1.config.TELEGRAM_BOT_TOKEN)
            .digest();
        const calculatedHash = (0, crypto_1.createHmac)('sha256', secretKey)
            .update(dataCheckString)
            .digest('hex');
        if (calculatedHash !== hash) {
            throw new common_1.UnauthorizedException('Data integrity check failed');
        }
        const authDate = urlParams.get('auth_date');
        if (authDate) {
            const authDateNum = Number(authDate);
            const now = Math.floor(Date.now() / 1000);
            if (now - authDateNum > 86400) {
                throw new common_1.UnauthorizedException('Auth date expired');
            }
        }
        const userStr = urlParams.get('user');
        if (!userStr)
            throw new common_1.UnauthorizedException('Missing user data');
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
};
exports.TelegramWebAuthProvider = TelegramWebAuthProvider;
exports.TelegramWebAuthProvider = TelegramWebAuthProvider = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], TelegramWebAuthProvider);
//# sourceMappingURL=telegram-web.provider.js.map