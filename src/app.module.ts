import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExchangeRateModule } from './modules/exchange-rate/exchange-rate.module';
import { AdminModule } from './modules/admin/admin.module';
import { ReceiptModule } from './modules/receipt/receipt.module';
import { PaymentModule } from './modules/payment/payment.module';
import { ReportModule } from './modules/report/report.module';
import { DatabaseConfig } from './common/config/database.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      useClass: DatabaseConfig,
    }),
    ExchangeRateModule,
    AdminModule,
    ReceiptModule,
    PaymentModule,
    ReportModule,
  ],
})
export class AppModule {} 