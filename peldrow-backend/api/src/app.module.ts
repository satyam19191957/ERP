
// Import the Module decorator from NestJS.
import { Module } from '@nestjs/common';

// Import the monitoring module creation function.
import { createObserveModule } from '@nestjs/observe';

// Import the main application controller.
import { AppController } from './app.controller.js';

// Import the main application service.
import { AppService } from './app.service.js';

// Import the Prisma module for database access.
import { PrismaModule } from './prisma/prisma.module.js';

// Import the Units of Measure module.
import { UnitsOfMeasureModule } from './units-of-measure/units-of-measure.module.js';

// Import the Product Categories module.
import { ProductCategoriesModule } from './product-categories/product-categories.module.js';

// Import the Products module.
import { ProductsModule } from './products/products.module.js';

// Create the monitoring module and its instrument for application monitoring.
export const { ObserveModule, ObserveInstrument } = createObserveModule();

// Define the main application module and register its dependencies.
@Module({
  // Import the modules required by the application.
  imports: [
    // Configure application monitoring using environment variables.
    ObserveModule.forRoot({
      // Read the monitoring application key from the environment.
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',

      // Read the monitoring application secret from the environment.
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',

      // Identify this application as the API service.
      serviceId: 'api',
    }),

    // Register Prisma so application modules can access database services.
    PrismaModule,

    // Register the Units of Measure functionality.
    UnitsOfMeasureModule,

    // Register the Product Categories functionality.
    ProductCategoriesModule,

    // Register the Products functionality.
    ProductsModule,
  ],

  // Register the main application controller.
  controllers: [AppController],

  // Register the main application service.
  providers: [AppService],
})

// Export the main module so NestJS can load the application.
export class AppModule {}
