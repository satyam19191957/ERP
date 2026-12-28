
// Import NestJS decorators and lifecycle interfaces.
import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';

// Import the PostgreSQL adapter used by Prisma.
import { PrismaPg } from '@prisma/adapter-pg';

// Import the generated Prisma Client.
import { PrismaClient } from '../generated/prisma/client.js';

// Injectable allows NestJS to create and inject this service into other classes.
@Injectable()

// Extend PrismaClient to access Prisma database operations.
// Implement NestJS lifecycle hooks to manage the database connection.
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  // Constructor runs when NestJS creates the PrismaService.
  constructor() {
    // Read the PostgreSQL connection URL from the environment variable.
    const connectionString = process.env.DATABASE_URL;

    // Stop application initialization if the database URL is missing.
    if (!connectionString) {
      throw new Error('DATABASE_URL is not configured');
    }

    // Create the PostgreSQL adapter using the connection URL.
    const adapter = new PrismaPg({ connectionString });

    // Initialize PrismaClient with the PostgreSQL adapter.
    super({ adapter });
  }

  // NestJS calls this method when the module is initialized.
  // Establish the database connection.
  async onModuleInit() {
    await this.$connect();
  }

  // NestJS calls this method when the application is shutting down.
  // Close the database connection gracefully.
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
