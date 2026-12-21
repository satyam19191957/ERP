
import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly prismaService: PrismaService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('db-check')
  async checkDatabase(): Promise<{ status: string }> {
    try {
      await this.prismaService.$queryRaw`SELECT 1`;
      return { status: 'connected' };
    } catch (error) {
      console.error('DATABASE CONNECTION ERROR:', error);
      throw error;
    }
  }

  // Test API 1: Check API status
  @Get('test')
  testApi(): object {
    return {
      message: 'Test API is working',
      status: 'success',
    };
  }

  // Test API 2: Return a welcome message
  @Get('test/hello')
  helloApi(): object {
    return {
      message: 'Hello! Welcome to Peldrow API',
    };
  }

  // Test API 3: Receive and return JSON data
  @Post('test/echo')
  echoApi(@Body() data: Record<string, unknown>): object {
    return {
      message: 'Data received successfully',
      receivedData: data,
    };
  }
}
