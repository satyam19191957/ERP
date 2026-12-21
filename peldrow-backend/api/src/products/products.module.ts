
import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';

// @Module() tells NestJS how to organize this feature module.
@Module({
  // Registers the controller that handles incoming Products API requests.
  controllers: [ProductsController],

  // Registers the service that contains Products business logic.
  providers: [ProductsService],
})

// Exports the ProductsModule so it can be imported into AppModule.
export class ProductsModule {}
