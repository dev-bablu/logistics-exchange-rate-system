import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportController } from './report.controller';
import { ReportService } from './report.service';
import { Receipt } from '../../entities/receipt.entity';
import { Payment } from '../../entities/payment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Receipt, Payment]),
  ],
  controllers: [ReportController],
  providers: [ReportService],
})
export class ReportModule {} 