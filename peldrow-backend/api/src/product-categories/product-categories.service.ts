
// Import NestJS exceptions and Injectable decorator.
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

// Import randomUUID to generate unique category IDs.
import { randomUUID } from 'node:crypto';

// Import the DTO used when creating a category.
import { CreateProductCategoryDto } from './dto/create-product-category.dto.js';

// Import the DTO used when updating a category.
import { UpdateProductCategoryDto } from './dto/update-product-category.dto.js';

// Injectable allows NestJS to inject this service into the controller.
@Injectable()
export class ProductCategoriesService {

  // Temporary in-memory array to store product categories.
  // Each category contains an ID, name, and optional description.
  private readonly categories: Array<{
    id: string;
    name: string;
    description?: string;
  }> = [];

  // Retrieve all product categories from the array.
  findAll() {
    return this.categories;
  }

  // Create a new product category using the validated DTO.
  create(dto: CreateProductCategoryDto) {

    // Check whether a category with the same name already exists.
    // toLowerCase() makes the comparison case-insensitive.
    const duplicate = this.categories.some(
      (category) =>
        category.name.toLowerCase() === dto.name.toLowerCase(),
    );

    // If the category name already exists, return HTTP 409 Conflict.
    if (duplicate) {
      throw new ConflictException('Product category name already exists');
    }

    // Generate a unique UUID and combine it with the submitted category data.
    const category = {
      id: randomUUID(),
      ...dto,
    };

    // Add the newly created category to the in-memory array.
    this.categories.push(category);

    // Return the newly created category.
    return category;
  }

  // Update an existing category using its ID and the supplied DTO.
  update(id: string, dto: UpdateProductCategoryDto) {

    // Search for the category matching the supplied ID.
    const category = this.categories.find((item) => item.id === id);

    // If the category does not exist, return HTTP 404 Not Found.
    if (!category) {
      throw new NotFoundException('Product category not found');
    }

    // Check for duplicate names only when a new name is provided.
    if (dto.name) {
      const duplicate = this.categories.some(
        (item) =>
          // Exclude the current category from the duplicate check.
          item.id !== id &&
          item.name.toLowerCase() === dto.name!.toLowerCase(),
      );

      // If another category already has this name, return HTTP 409 Conflict.
      if (duplicate) {
        throw new ConflictException('Product category name already exists');
      }
    }

    // Apply the supplied update fields to the existing category object.
    Object.assign(category, dto);

    // Return the updated category.
    return category;
  }
}
