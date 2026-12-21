
 // Import NestJS exceptions and Injectable decorator.
import {
  ConflictException,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';

// Import randomUUID to generate unique IDs.
import { randomUUID } from 'node:crypto';

// Import the DTO used to validate unit creation data.
import { CreateUnitOfMeasureDto } from './dto/create-unit-of-measure.dto.js';

// Injectable allows NestJS to inject this service into the controller.
@Injectable()
export class UnitsOfMeasureService {
  // Temporary in-memory array used to store UOM records.
  private readonly units: Array<{
    id: string;
    name: string;
    code: string;
    symbol?: string;
    category: string;
    ratio: string;
    isReference: boolean;
    description?: string;
  }> = [];

  // Retrieve all available units.
  findAll() {
    return this.units;
  }

  // Create a new Unit of Measure.
  create(dto: CreateUnitOfMeasureDto) {
    // Check whether the unit code already exists.
    const duplicate = this.units.some(
      (unit) => unit.code.toLowerCase() === dto.code.toLowerCase(),
    );

    // Reject duplicate unit codes.
    if (duplicate) {
      throw new ConflictException('Unit code already exists');
    }

    // A reference unit must have ratio 1.
    if (dto.isReference && Number(dto.ratio) !== 1) {
      throw new UnprocessableEntityException(
        'Reference unit ratio must be 1',
      );
    }

    // Check whether this category already has a reference unit.
    const referenceExists = this.units.some(
      (unit) =>
        unit.category === dto.category && unit.isReference,
    );

    // Reject a second reference unit in the same category.
    if (dto.isReference && referenceExists) {
      throw new ConflictException(
        'Reference unit already exists for this category',
      );
    }

    // Generate a UUID and combine it with the submitted data.
    const unit = {
      id: randomUUID(),
      ...dto,
    };

    // Save the new unit temporarily in memory.
    this.units.push(unit);

    // Return the created unit.
    return unit;
  }
}
