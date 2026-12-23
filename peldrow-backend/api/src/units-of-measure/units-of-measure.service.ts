
import {
  ConflictException,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';

import { CreateUnitOfMeasureDto } from './dto/create-unit-of-measure.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UnitsOfMeasureService {
  // PrismaService connects this API to PostgreSQL.
  constructor(private readonly prisma: PrismaService) {}

  // Retrieve all units from the PostgreSQL table.
  async findAll() {
    return this.prisma.unitOfMeasure.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  // Validate and save a new unit in PostgreSQL.
  async create(dto: CreateUnitOfMeasureDto) {
    // Check for an existing unit code (case-insensitive).
    const duplicate = await this.prisma.unitOfMeasure.findFirst({
      where: {
        code: { equals: dto.code, mode: 'insensitive' },
      },
    });

    if (duplicate) {
      throw new ConflictException('Unit code already exists');
    }

    // A reference unit must have a ratio of 1.
    if (dto.isReference && Number(dto.ratio) !== 1) {
      throw new UnprocessableEntityException(
        'Reference unit ratio must be 1',
      );
    }

    // Check whether this category already has a reference unit.
    const referenceExists = await this.prisma.unitOfMeasure.findFirst({
      where: {
        category: dto.category,
        isReference: true,
      },
    });

    if (dto.isReference && referenceExists) {
      throw new ConflictException(
        'Reference unit already exists for this category',
      );
    }

    // Insert the unit into PostgreSQL.
    return this.prisma.unitOfMeasure.create({
      data: { ...dto },
    });
  }
}
