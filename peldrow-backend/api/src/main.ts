
// Import NestJS exceptions and validation utilities.
import {
  UnprocessableEntityException,
  ValidationPipe,
} from '@nestjs/common';

// Import NestFactory to create and start the NestJS application.
import { NestFactory } from '@nestjs/core';

// Import the main application module and monitoring configuration.
import { AppModule, ObserveInstrument } from './app.module.js';

// This function creates and starts the backend application.
async function bootstrap() {
  // Create the NestJS application using AppModule.
  // ObserveInstrument enables the configured application monitoring.
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  // Add a common API prefix to all application routes.
  // Example: /products becomes /api/v1/products.
  app.setGlobalPrefix('api/v1');

  // Apply validation rules globally to incoming API requests.
  app.useGlobalPipes(
    new ValidationPipe({
      // Remove properties that are not defined in the DTO.
      whitelist: true,

      // Reject requests containing properties not defined in the DTO.
      forbidNonWhitelisted: true,

      // Automatically transform incoming values when possible.
      transform: true,

      // Customize validation errors and return HTTP 422.
      exceptionFactory: (errors) =>
        new UnprocessableEntityException(
          // Collect the field name and its validation error messages.
          errors.map((error) => ({
            field: error.property,
            issue: Object.values(error.constraints ?? {}),
          })),
        ),
    }),
  );

  // Start the backend server.
  // Use the PORT environment variable if available; otherwise use 3000.
  await app.listen(process.env.PORT ?? 3000);
}

// Execute the bootstrap function to start the application.
await bootstrap();
