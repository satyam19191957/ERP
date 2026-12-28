
// Import validation decorators from class-validator.
import {
  IsOptional,
  IsString,
  Length,
  MaxLength,
} from 'class-validator';

// DTO = Data Transfer Object.
// It defines and validates the data accepted when creating a product category.
export class CreateProductCategoryDto {

  // Category name must be a string.
  @IsString()

  // Category name must contain at least 2 and at most 100 characters.
  @Length(2, 100)
  name!: string;

  // Description is optional. If omitted or null, its validators are skipped.
  @IsOptional()

  // If provided, description must be a string.
  @IsString()

  // Description cannot exceed 250 characters.
  @MaxLength(250)
  description?: string;
}
