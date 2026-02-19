# SYB Monorepo

Production-ready Node.js monorepo using pnpm and Turborepo.

## Structure

- **apps/api**: NestJS Backend API
- **apps/bot**: Telegram Bot (grammY)
- **packages/database**: Prisma Schema & Client
- **packages/config**: Shared Configuration
- **packages/shared**: Shared DTOs, Enums, Interfaces

## Getting Started

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Setup Environment**
   ```bash
   cp .env.example .env
   # Update .env with your credentials
   ```

3. **Start Infrastructure (Postgres, Redis)**
   ```bash
   cd infra/docker
   docker-compose up -d
   ```

4. **Initialize Database**
   ```bash
   pnpm run db:generate
   pnpm run db:push
   ```

5. **Start Development Server**
   ```bash
   pnpm dev
   ```

## API Documentation

Swagger documentation is available at `http://localhost:3000/api/docs` when the API is running.

## Commands

- `pnpm build`: Build all apps and packages
- `pnpm dev`: Start all apps in watch mode
- `pnpm lint`: Lint all code
- `pnpm format`: Format all code
