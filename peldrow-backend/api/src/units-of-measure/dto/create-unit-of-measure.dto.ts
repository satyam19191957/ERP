
// Import validation decorators from class-validator.
import {
  IsOptional,
  IsString,
  Length,
  MaxLength,
  IsIn,
  IsBoolean,
  Matches,
} from 'class-validator';

// DTO defines the fields and validation rules
// for creating a Unit of Measure.
export class CreateUnitOfMeasureDto {
  // Name must contain 2 to 100 characters.
  @IsString()
  @Length(2, 100)
  name!: string;

  // Code must contain 2 to 20 characters.
  @IsString()
  @Length(2, 20)
  code!: string;

  // Symbol is optional.
  @IsOptional()
  @IsString()
  @MaxLength(10)
  symbol?: string;

  // Category identifies the measurement type.
  // Allowed values: unit, weight, volume, time.
  @IsIn(['unit', 'weight', 'volume', 'time'])
  category!: string;

  // Ratio represents the conversion value
  // relative to the category's reference unit.
  // Example: Gram = 0.001000 kg.
  @IsString()
  @Matches(/^(?=.*[1-9])\d+(\.\d{1,6})?$/)
  ratio!: string;

  // Identifies whether this is the reference unit.
  @IsBoolean()
  isReference!: boolean;

  // Description is optional.
  @IsOptional()
  @IsString()
  @MaxLength(250)
  description?: string;
}
