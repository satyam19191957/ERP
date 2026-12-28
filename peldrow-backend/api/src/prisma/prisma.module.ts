
// Import Global and Module decorators from NestJS.
import { Global, Module } from '@nestjs/common';

// Import the service responsible for Prisma database operations.
import { PrismaService } from './prisma.service.js';

// Make this module globally available throughout the application.
// Other modules do not need to import PrismaModule individually.
@Global()

// Define the Prisma module configuration.
@Module({
  // Register PrismaService so NestJS can create and manage it.
  providers: [PrismaService],

  // Export PrismaService so other modules can inject and use it.
  exports: [PrismaService],
})

// Export PrismaModule so it can be registered in AppModule.
export class PrismaModule {}
