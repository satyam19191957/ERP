
// Import the Module decorator from NestJS.
import { Module } from '@nestjs/common';

// Import the controller that handles Product Category HTTP requests.
import { ProductCategoriesController } from './product-categories.controller.js';

// Import the service that contains Product Category business logic.
import { ProductCategoriesService } from './product-categories.service.js';

// Define the Product Categories module.
@Module({
  // Register the controller to handle incoming API requests.
  controllers: [ProductCategoriesController],

  // Register the service to handle category operations.
  providers: [ProductCategoriesService],
})

// Export the module so it can be imported into AppModule.
export class ProductCategoriesModule {}
