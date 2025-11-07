import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Receipt } from '../../entities/receipt.entity';
import { Payment } from '../../entities/payment.entity';
import { generateFxReport } from '../../common/utils/exchange-rate.utils';

@Injectable()
export class ReportService {
  constructor(
    @InjectRepository(Receipt)
    private receiptRepository: Repository<Receipt>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
  ) {}

  async generateFxReport() {
    const [receipts, payments] = await Promise.all([
      this.receiptRepository.find({
        order: { date: 'ASC' },
      }),
      this.paymentRepository.find({
        order: { date: 'ASC' },
      }),
    ]);

    // Transform receipts to match the expected format
    const transformedReceipts = receipts.map(receipt => ({
      receiptId: receipt.receiptId,
      currency: receipt.currency,
      amount: receipt.amount,
      amountBaseUsd: receipt.amountBaseUsd,
    }));

    // Transform payments to match the expected format
    const transformedPayments = payments.map(payment => ({
      receiptId: payment.receiptId,
      amount: payment.amount,
      amountBaseUsd: payment.amountBaseUsd,
      fxRealizedUsd: payment.fxRealizedUsd,
    }));

    return generateFxReport({
      receipts: transformedReceipts,
      payments: transformedPayments,
    });
  }

  async generateReceiptReport() {
    const receipts = await this.receiptRepository.find({
      order: { date: 'DESC' },
    });

    return receipts.map(receipt => ({
      receiptId: receipt.receiptId,
      date: receipt.date,
      currency: receipt.currency,
      amount: receipt.amount,
      exrAtReceipt: {
        date: receipt.exrDate,
        baseCurrency: receipt.exrBaseCurrency,
        quoteCurrency: receipt.exrQuoteCurrency,
        rate: receipt.exrRate,
        source: receipt.exrSource,
      },
      amountBaseUsd: receipt.amountBaseUsd,
    }));
  }

  async generatePaymentReport() {
    const payments = await this.paymentRepository.find({
      order: { date: 'DESC' },
    });

    return payments.map(payment => ({
      paymentId: payment.paymentId,
      receiptId: payment.receiptId,
      date: payment.date,
      currency: payment.currency,
      amount: payment.amount,
      exrUsed: {
        date: payment.exrDate,
        baseCurrency: payment.exrBaseCurrency,
        quoteCurrency: payment.exrQuoteCurrency,
        rate: payment.exrRate,
        source: payment.exrSource,
        version: payment.exrVersion,
      },
      amountBaseUsd: payment.amountBaseUsd,
      fxRealizedUsd: payment.fxRealizedUsd,
    }));
  }
} 