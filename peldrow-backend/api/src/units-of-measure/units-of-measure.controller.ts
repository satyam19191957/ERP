
// Import NestJS decorators for handling HTTP requests and request bodies.
import { Body, Controller, Get, Post } from '@nestjs/common';

// Import the DTO used to validate unit creation data.
import { CreateUnitOfMeasureDto } from './dto/create-unit-of-measure.dto.js';

// Import the service containing Units of Measure business logic.
import { UnitsOfMeasureService } from './units-of-measure.service.js';

// Define the common route prefix for all Units of Measure endpoints.
// API base path: /api/v1/units-of-measure
@Controller('units-of-measure')
export class UnitsOfMeasureController {

  // Inject UnitsOfMeasureService to handle unit-related operations.
  constructor(
    private readonly unitsOfMeasureService: UnitsOfMeasureService,
  ) {}

  // GET /api/v1/units-of-measure
  // Retrieve all available units of measure.
  @Get()
  findAll() {
    // Delegate the request to the service.
    return this.unitsOfMeasureService.findAll();
  }

  // POST /api/v1/units-of-measure
  // Create a new unit of measure.
  @Post()
  create(@Body() dto: CreateUnitOfMeasureDto) {
    // @Body() extracts the incoming JSON request body.
    // The DTO defines the validation rules for the submitted data.
    return this.unitsOfMeasureService.create(dto);
  }
}
