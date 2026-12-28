
import dotenv from 'dotenv';
dotenv.config({ path: '../../.env' });
import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.setGlobalPrefix('api/v1');
  app.enableCors();

  await app.listen(3000);

  console.log('PELDROW ERP BACKEND STARTED');
  console.log('API: http://localhost:3000/api/v1');
}

bootstrap();
