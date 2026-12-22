import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { VendorsController } from './vendors.controller.js';
import { VendorsService } from './vendors.service.js';

describe('VendorsController', () => {
  let controller: VendorsController;

  const vendorsServiceMock = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VendorsController],
      providers: [
        {
          provide: VendorsService,
          useValue: vendorsServiceMock,
        },
      ],
    }).compile();

    controller = module.get<VendorsController>(VendorsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});