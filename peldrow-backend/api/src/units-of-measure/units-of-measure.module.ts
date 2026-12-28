
// Import the Module decorator from NestJS.
import { Module } from '@nestjs/common';

// Import the controller that handles Units of Measure HTTP requests.
import { UnitsOfMeasureController } from './units-of-measure.controller.js';

// Import the service that contains Units of Measure business logic.
import { UnitsOfMeasureService } from './units-of-measure.service.js';

// Define the Units of Measure module.
@Module({
  // Register the controller to handle incoming UOM API requests.
  controllers: [UnitsOfMeasureController],

  // Register the service to handle unit-related business operations.
  providers: [UnitsOfMeasureService],
})

// Export the module so it can be imported into AppModule.
export class UnitsOfMeasureModule {}
