// Previously, product details were stored in a temporary in-memory array.
// Data was lost whenever the application restarted.
// Now, PrismaService is used to store and retrieve product data
// permanently from the PostgreSQL database.

import {
  UnprocessableEntityException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CreateProductDto } from './dto/create-product.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

// Injectable allows NestJS to manage this service and inject dependencies.
@Injectable()
export class ProductsService {
  // Inject PrismaService to access the PostgreSQL database.
  constructor(private readonly prisma: PrismaService) {}

  // Retrieve all products from the PostgreSQL products table.
  async findAll() {
    return this.prisma.product.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Find one product using its unique ID.
  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    // Return HTTP 404 if the product does not exist.
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  // Validate and create a product in PostgreSQL.
  async create(dto: CreateProductDto) {
    // Check whether the product code already exists.
    const duplicate = await this.prisma.product.findFirst({
      where: {
        code: {
          equals: dto.code,
          mode: 'insensitive',
        },
      },
    });

    // Return HTTP 409 if the product code is already used.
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

    // Save the validated product in PostgreSQL.
    // Prisma generates the UUID and createdAt using schema defaults.
    return this.prisma.product.create({
      data: {
        ...dto,
      },
    });
  }
}
