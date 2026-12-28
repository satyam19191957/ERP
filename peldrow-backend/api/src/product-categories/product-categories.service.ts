
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CreateProductCategoryDto } from './dto/create-product-category.dto.js';
import { UpdateProductCategoryDto } from './dto/update-product-category.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ProductCategoriesService {
  // Connect this service to PostgreSQL through Prisma.
  constructor(private readonly prisma: PrismaService) {}

  // Retrieve all categories from PostgreSQL.
  async findAll() {
    return this.prisma.productCategory.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  // Create a new category in PostgreSQL.
  async create(dto: CreateProductCategoryDto) {
    // Check for duplicate category names.
    const duplicate = await this.prisma.productCategory.findFirst({
      where: {
        name: { equals: dto.name, mode: 'insensitive' },
      },
    });

    if (duplicate) {
      throw new ConflictException(
        'Product category name already exists',
      );
    }

    // Insert the category into PostgreSQL.
    return this.prisma.productCategory.create({
      data: { ...dto },
    });
  }

  // Update an existing category in PostgreSQL.
  async update(id: string, dto: UpdateProductCategoryDto) {
    // Check whether the category exists.
    const category = await this.prisma.productCategory.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Product category not found');
    }

    // Check for duplicate names if the name is being changed.
    if (dto.name) {
      const duplicate = await this.prisma.productCategory.findFirst({
        where: {
          name: { equals: dto.name, mode: 'insensitive' },
          NOT: { id },
        },
      });

      if (duplicate) {
        throw new ConflictException(
          'Product category name already exists',
        );
      }
    }

    // Update the category in PostgreSQL.
    return this.prisma.productCategory.update({
      where: { id },
      data: { ...dto },
    });
  }
}
