import { Body, Controller, Get, Post } from '@nestjs/common';

import { PaymentTermsService } from './payment-terms.service.js';
import { CreatePaymentTermDto } from './dto/create-payment-term.dto.js';

@Controller('payment-terms')
export class PaymentTermsController {
  constructor(
    private readonly paymentTermsService: PaymentTermsService,
  ) {}

  @Get()
  findAll() {
    return this.paymentTermsService.findAll();
  }

  @Post()
  create(@Body() dto: CreatePaymentTermDto) {
    return this.paymentTermsService.create(dto);
  }
}