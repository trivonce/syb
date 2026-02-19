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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const users_service_1 = require("../users/users.service");
const telegram_web_provider_1 = require("./providers/telegram-web.provider");
const telegram_bot_provider_1 = require("./providers/telegram-bot.provider");
let AuthService = class AuthService {
    constructor(usersService, jwtService, telegramWebProvider, telegramBotProvider) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.telegramWebProvider = telegramWebProvider;
        this.telegramBotProvider = telegramBotProvider;
    }
    async validateUser(email, pass) {
        return null;
    }
    async validateTelegramWeb(loginDto) {
        const verified = await this.telegramWebProvider.validate(loginDto);
        let user = await this.usersService.findByTelegramId(verified.id);
        if (!user) {
            user = await this.usersService.createWithTelegram({
                telegramId: verified.id,
                username: verified.username,
                firstName: verified.first_name,
                lastName: verified.last_name,
                photoUrl: verified.photo_url,
            });
        }
        return this.login(user);
    }
    async loginByTelegramId(telegramId) {
        const user = await this.usersService.findByTelegramId(telegramId);
        if (!user) {
            throw new common_1.UnauthorizedException('User not found');
        }
        return this.login(user);
    }
    async validateTelegramBot(payload) {
        const verified = await this.telegramBotProvider.validate(payload);
        let user = await this.usersService.findByTelegramId(verified.telegramId);
        if (!user) {
            if (verified.phoneNumber) {
                const userByPhone = await this.usersService.findByPhone(verified.phoneNumber);
                if (userByPhone) {
                    await this.usersService.linkTelegramAccount(userByPhone.id, {
                        telegramId: verified.telegramId,
                        username: verified.username,
                        firstName: verified.firstName,
                        lastName: verified.lastName
                    });
                    return this.login(userByPhone);
                }
            }
            user = await this.usersService.createWithTelegram({
                telegramId: verified.telegramId,
                phoneNumber: verified.phoneNumber,
                firstName: verified.firstName,
                lastName: verified.lastName,
                username: verified.username
            });
        }
        return this.login(user);
    }
    async login(user) {
        const payload = {
            username: user.email || user.phoneNumber || user.id,
            sub: user.id,
            role: user.role
        };
        return {
            access_token: this.jwtService.sign(payload),
            refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
        };
    }
    async register(data) {
        throw new common_1.UnauthorizedException('Not implemented');
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        telegram_web_provider_1.TelegramWebAuthProvider,
        telegram_bot_provider_1.TelegramBotAuthProvider])
], AuthService);
//# sourceMappingURL=auth.service.js.map