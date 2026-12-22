
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { readFileSync } from 'fs';
import { join } from 'path';
import { parse } from 'yaml';
import { ApiResponseService } from './common/api-response.service';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly apiResponseService: ApiResponseService,
    private readonly prismaService: PrismaService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('api/v1/openapi.json')
  getOpenApi() {
    const filePath = join(
      __dirname,
      '../../../packages/contracts/openapi.yaml',
    );

    const yamlContent = readFileSync(filePath, 'utf8');

    return parse(yamlContent);
  }

  @Get('api/v1/test-success')
  testSuccess() {
    return this.apiResponseService.success({
      message: 'API response working successfully',
    });
  }

  @Get('api/v1/test-list')
  testList() {
    return this.apiResponseService.list(
      [
        {
          id: 1,
          name: 'Test User',
        },
      ],
      {
        limit: 25,
        nextCursor: null,
        hasMore: false,
      },
    );
  }

  @Get('api/v1/test-db')
  async testDatabase() {
  try {
    const result = await this.prismaService.$queryRaw`
      SELECT current_database() AS database,
             current_user AS username
    `;

    return this.apiResponseService.success(result);
  } catch (error) {
    console.error('PRISMA DATABASE ERROR:', error);

    return {
      error: {
        message: error instanceof Error ? error.message : String(error),
      },
    };
  }
}
}
