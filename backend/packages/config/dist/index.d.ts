import { z } from 'zod';
declare const envSchema: z.ZodObject<{
    DATABASE_URL: z.ZodString;
    PORT: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    JWT_SECRET: z.ZodString;
    REDIS_HOST: z.ZodDefault<z.ZodString>;
    REDIS_PORT: z.ZodDefault<z.ZodString>;
    TELEGRAM_BOT_TOKEN: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    DATABASE_URL: string;
    PORT: string;
    JWT_SECRET: string;
    REDIS_HOST: string;
    REDIS_PORT: string;
    TELEGRAM_BOT_TOKEN?: string | undefined;
}, {
    DATABASE_URL: string;
    JWT_SECRET: string;
    PORT?: string | undefined;
    REDIS_HOST?: string | undefined;
    REDIS_PORT?: string | undefined;
    TELEGRAM_BOT_TOKEN?: string | undefined;
}>;
export type EnvConfig = z.infer<typeof envSchema>;
declare let config: EnvConfig;
export { config };
