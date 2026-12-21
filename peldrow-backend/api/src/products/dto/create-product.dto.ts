
import {
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
} from 'class-validator';

// DTO (Data Transfer Object) defines the structure of incoming product data.
// class-validator decorators check whether the submitted values are valid.
export class CreateProductDto {

  // Product name must be a string between 2 and 150 characters.
  @IsString()
  @Length(2, 150)
  name!: string;

  // Product code must be a string between 2 and 50 characters.
  @IsString()
  @Length(2, 50)
  code!: string;

  // Only these three product types are allowed.
  @IsIn(['stockable', 'service', 'consumable'])
  type!: string;

  // Category ID must have a valid UUID format.
  @IsUUID()
  categoryId!: string;

  // Unit of Measure ID must have a valid UUID format.
  @IsUUID()
  uomId!: string;

  // Sales price must be a string with exactly two decimal places.
  // Example: "50000.00"
  @IsString()
  @Matches(/^\d+(\.\d{2})$/)
  salesPrice!: string;

  // Product cost must be a string with exactly six decimal places.
  // Example: "40000.000000"
  @IsString()
  @Matches(/^\d+(\.\d{6})$/)
  cost!: string;

  // Phase 1 supports only the average costing method.
  @IsIn(['average'])
  costingMethod!: string;

  // Tracking must be none, lot or serial.
  @IsIn(['none', 'lot', 'serial'])
  tracking!: string;

  // Tax ID is optional.
  // If provided, it must have a valid UUID format.
  @IsOptional()
  @IsUUID()
  salesTaxId?: string;

  // Purchase tax ID is optional.
  @IsOptional()
  @IsUUID()
  purchaseTaxId?: string;

  // Income account ID is optional at DTO level.
  // The service applies product-type-specific business rules.
  @IsOptional()
  @IsUUID()
  incomeAccountId?: string;

  // Expense account ID is optional at DTO level.
  // The service checks whether it is required for consumable products.
  @IsOptional()
  @IsUUID()
  expenseAccountId?: string;

  // Inventory account ID is optional at DTO level.
  // The service checks whether it is required or prohibited.
  @IsOptional()
  @IsUUID()
  inventoryAccountId?: string;
}
