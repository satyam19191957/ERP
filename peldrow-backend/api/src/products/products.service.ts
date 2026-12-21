
import {
  UnprocessableEntityException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';
import { CreateProductDto } from './dto/create-product.dto.js';

// @Injectable() allows NestJS to manage and inject this service.
@Injectable()
export class ProductsService {

  // Temporary in-memory storage for product records.
  // Each record contains the DTO fields, a unique ID and creation date.
  // Note: Data will be lost when the application restarts.
  private readonly products: Array<
    CreateProductDto & {
      id: string;
      createdAt: Date;
    }
  > = [];

  // Returns all products currently stored in the array.
  findAll() {
    return this.products;
  }

  // Finds and returns one product using its unique ID.
  findOne(id: string) {

    // Search the products array for a matching product ID.
    const product = this.products.find((item) => item.id === id);

    // If no product is found, return an HTTP 404 error.
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  // Creates a new product after applying business validations.
  create(dto: CreateProductDto) {

    // Check whether the product code already exists.
    // toLowerCase() makes the duplicate check case-insensitive.
    const duplicate = this.products.some(
      (product) =>
        product.code.toLowerCase() === dto.code.toLowerCase(),
    );

    // Do not allow another product with the same code.
    // Return HTTP 409 Conflict when a duplicate is found.
    if (duplicate) {
      throw new ConflictException('Product code already exists');
    }

    // Income account is mandatory for service and stockable products.
    if (
      (dto.type === 'service' || dto.type === 'stockable') &&
      !dto.incomeAccountId
    ) {
      throw new UnprocessableEntityException(
        'Income account is required for service and stockable products',
      );
    }

    // Consumable products must have an expense account.
    if (dto.type === 'consumable' && !dto.expenseAccountId) {
      throw new UnprocessableEntityException(
        'Expense account is required for consumable products',
      );
    }

    // Stockable products must have an inventory account.
    if (dto.type === 'stockable' && !dto.inventoryAccountId) {
      throw new UnprocessableEntityException(
        'Inventory account is required for stockable products',
      );
    }

    // Service products must not have an inventory account.
    if (dto.type === 'service' && dto.inventoryAccountId) {
      throw new UnprocessableEntityException(
        'Service products cannot have an inventory account',
      );
    }

    // Create the product object.
    // randomUUID() automatically generates a unique product ID.
    // The spread operator copies all validated DTO fields.
    // new Date() records when the product was created.
    const product = {
      id: randomUUID(),
      ...dto,
      createdAt: new Date(),
    };

    // Add the new product to temporary in-memory storage.
    this.products.push(product);

    // Return the newly created product to the controller.
    return product;
  }
}
