
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCustomerDto } from './dto/create-customer.dto.js';
import { UpdateCustomerDto } from './dto/update-customer.dto.js';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCustomerDto) {
    const paymentTerm = await this.prisma.paymentTerm.findUnique({
      where: { id: dto.paymentTermId },
    });

    if (!paymentTerm) {
      throw new BadRequestException('Invalid payment term ID');
    }

    const receivableAccount = dto.receivableAccountId
      ? await this.prisma.account.findUnique({
          where: { id: dto.receivableAccountId },
        })
      : await this.prisma.account.findFirst({
          where: { name: 'Accounts receivable' },
        });

    if (!receivableAccount) {
      throw new BadRequestException('Accounts receivable account not found');
    }

    return this.prisma.customer.create({
      data: {
        legalName: dto.legalName,
        taxId: dto.taxId,
        currency: dto.currency,
        paymentTermId: dto.paymentTermId,
        receivableAccountId: receivableAccount.id,
        billingAddress: dto.billingAddress as Prisma.InputJsonValue,
        email: dto.email,
        phone: dto.phone,
      },
      include: {
        paymentTerm: true,
        receivableAccount: true,
      },
    });
  }

  async findAll({
  q,
  limit,
  cursor,
}: {
  q?: string;
  limit?: string;
  cursor?: string;
}) {
  const take = limit === undefined ? 25 : Number(limit);

  if (!Number.isInteger(take) || take < 1 || take > 100) {
    throw new BadRequestException('Limit must be between 1 and 100');
  }

  const customers = await this.prisma.customer.findMany({
    where: q
      ? {
          legalName: {
            contains: q,
            mode: 'insensitive',
          },
        }
      : undefined,
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    include: {
      paymentTerm: true,
      receivableAccount: true,
    },
    orderBy: [
      { createdAt: 'desc' },
      { id: 'desc' },
    ],
  });

  const hasMore = customers.length > take;
  const data = hasMore ? customers.slice(0, take) : customers;

  const nextCursor =
    hasMore && data.length > 0
      ? data[data.length - 1].id
      : null;

  return {
    data,
    page: {
      limit: take,
      nextCursor,
      hasMore,
    },
  };
}
  async findOne(id: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
      include: {
        paymentTerm: true,
        receivableAccount: true,
      },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  async update(id: string, dto: UpdateCustomerDto) {
    await this.findOne(id);

    if (dto.paymentTermId) {
      const paymentTerm = await this.prisma.paymentTerm.findUnique({
        where: { id: dto.paymentTermId },
      });

      if (!paymentTerm) {
        throw new BadRequestException('Invalid payment term ID');
      }
    }

    if (dto.receivableAccountId) {
      const account = await this.prisma.account.findUnique({
        where: { id: dto.receivableAccountId },
      });

      if (!account) {
        throw new BadRequestException('Invalid receivable account ID');
      }
    }

    const {
      paymentTermId,
      receivableAccountId,
      billingAddress,
      ...otherFields
    } = dto;

    const data: Prisma.CustomerUpdateInput = {
      ...otherFields,
      ...(paymentTermId
        ? { paymentTerm: { connect: { id: paymentTermId } } }
        : {}),
      ...(receivableAccountId
        ? { receivableAccount: { connect: { id: receivableAccountId } } }
        : {}),
      ...(billingAddress !== undefined
        ? {
            billingAddress: billingAddress as Prisma.InputJsonValue,
          }
        : {}),
    };

    try {
  return await this.prisma.customer.update({
    where: { id },
    data,
    include: {
      paymentTerm: true,
      receivableAccount: true,
    },
  });
} catch (error) {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2025'
  ) {
    throw new NotFoundException('Customer not found');
  }

  throw error;
}
  }
}


  
