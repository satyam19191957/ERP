import {
  Injectable,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class PaymentTermsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.paymentTerm.findMany({
      orderBy: {
        dueDays: 'asc',
      },
    });
  }

  async create(dto: { name: string; days: number }) {
    if (!dto.name?.trim()) {
      throw new BadRequestException('Payment term name is required');
    }

    if (!Number.isInteger(dto.days) || dto.days < 0) {
      throw new BadRequestException('Days must be a non-negative integer');
    }

    const code = dto.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

    try {
      return await this.prisma.paymentTerm.create({
        data: {
          code,
          name: dto.name.trim(),
          dueDays: dto.days,
        },
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('This payment term already exists');
      }

      throw error;
    }
  }
}