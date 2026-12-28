
// Import PartialType from NestJS mapped types.
import { PartialType } from '@nestjs/mapped-types';

// Import the DTO containing product category creation fields and validations.
import { CreateProductCategoryDto } from './create-product-category.dto.js';

// Extend the Create DTO but make all its properties optional.
// This allows clients to update only the fields they want to change.
export class UpdateProductCategoryDto extends PartialType(
  CreateProductCategoryDto,
) {}
