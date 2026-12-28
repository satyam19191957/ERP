import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { VendorsService } from './vendors.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('VendorsService', () => {
  let service: VendorsService;

  const prismaMock = {
    vendor: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    paymentTerm: {
      findUnique: jest.fn(),
    },
    account: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VendorsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<VendorsService>(VendorsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});