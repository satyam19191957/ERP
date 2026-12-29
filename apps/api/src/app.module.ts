import 'dotenv/config';
import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { VendorsModule } from './vendors/vendors.module.js';
import { CustomersModule } from './customers/customers.module.js';
import { PaymentTermsModule } from './payment-terms/payment-terms.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'api',
    }),
    PrismaModule,
    VendorsModule,
    CustomersModule,
    PaymentTermsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
