
import 'dotenv/config';
import { config } from 'dotenv';
import { resolve } from 'path';
import { existsSync } from 'fs';
import { ApiExceptionFilter } from './common/api-exception.filter';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module';
import type { Request, Response, NextFunction } from 'express';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';

const envPaths = [
  resolve(process.cwd(), 'apps/api/.env'),
  resolve(process.cwd(), '.env'),
];

const envFile = envPaths.find((filePath) => existsSync(filePath));

if (envFile) {
  config({ path: envFile });
}

console.log('Environment file found:', Boolean(envFile));
console.log('DATABASE_URL loaded:', Boolean(process.env.DATABASE_URL));

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  app.use(cookieParser());

  app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(
    'REQUEST CHECK:',
    req.method,
    req.url,
    req.headers['content-type'],
    typeof req.body,
  );
  next();
});

  app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);
  
  
  console.log('HTTP adapter:', app.getHttpAdapter().getType());

  app.useGlobalFilters(new ApiExceptionFilter());

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
