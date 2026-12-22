
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateVendorDto } from './dto/create-vendor.dto.js';
import { UpdateVendorDto } from './dto/update-vendor.dto.js';

@Injectable()
export class VendorsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateVendorDto) {
    const paymentTerm = await this.prisma.paymentTerm.findUnique({
      where: { id: dto.paymentTermId },
    });

    if (!paymentTerm) {
      throw new BadRequestException('Invalid payment term ID');
    }

    const payableAccount = dto.payableAccountId
      ? await this.prisma.account.findUnique({
          where: { id: dto.payableAccountId },
        })
      : await this.prisma.account.findFirst({
          where: { name: 'Accounts payable' },
        });

    if (!payableAccount) {
      throw new BadRequestException('Accounts payable account not found');
    }

    return this.prisma.vendor.create({
      data: {
        legalName: dto.legalName,
        taxId: dto.taxId,
        currency: dto.currency,
        paymentTermId: dto.paymentTermId,
        payableAccountId: payableAccount.id,
        billingAddress: dto.billingAddress as Prisma.InputJsonValue,
        email: dto.email,
        phone: dto.phone,
      },
      include: {
        paymentTerm: true,
        payableAccount: true,
      },
    });
  }

  async findAll() {
    return this.prisma.vendor.findMany({
      include: {
        paymentTerm: true,
        payableAccount: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const vendor = await this.prisma.vendor.findUnique({
      where: { id },
      include: {
        paymentTerm: true,
        payableAccount: true,
      },
    });

    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    return vendor;
  }

  async update(id: string, dto: UpdateVendorDto) {
    await this.findOne(id);

    if (dto.paymentTermId) {
      const paymentTerm = await this.prisma.paymentTerm.findUnique({
        where: { id: dto.paymentTermId },
      });

      if (!paymentTerm) {
        throw new BadRequestException('Invalid payment term ID');
      }
    }

    if (dto.payableAccountId) {
      const account = await this.prisma.account.findUnique({
        where: { id: dto.payableAccountId },
      });

      if (!account) {
        throw new BadRequestException('Invalid payable account ID');
      }
    }

    const {
      paymentTermId,
      payableAccountId,
      billingAddress,
      ...otherFields
    } = dto;

    const data: Prisma.VendorUpdateInput = {
      ...otherFields,
      ...(paymentTermId
        ? { paymentTerm: { connect: { id: paymentTermId } } }
        : {}),
      ...(payableAccountId
        ? { payableAccount: { connect: { id: payableAccountId } } }
        : {}),
      ...(billingAddress !== undefined
        ? {
            billingAddress:
              billingAddress as Prisma.InputJsonValue,
          }
        : {}),
    };

    try {
      return await this.prisma.vendor.update({
        where: { id },
        data,
        include: {
          paymentTerm: true,
          payableAccount: true,
        },
      });
    }      catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Vendor not found');
      }

      throw error;
    }
  }
}
