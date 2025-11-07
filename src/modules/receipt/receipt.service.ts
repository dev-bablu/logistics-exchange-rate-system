import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Receipt } from '../../entities/receipt.entity';
import { CreateReceiptDto, ReceiptResponseDto } from '../../dto/receipt.dto';
import { ExchangeRateService } from '../exchange-rate/exchange-rate.service';
import { toUSD } from '../../common/utils/exchange-rate.utils';

@Injectable()
export class ReceiptService {
  constructor(
    @InjectRepository(Receipt)
    private receiptRepository: Repository<Receipt>,
    private exchangeRateService: ExchangeRateService,
  ) {}

  async createReceipt(createDto: CreateReceiptDto): Promise<ReceiptResponseDto> {
    // Get the effective exchange rate for the receipt date
    const effectiveRate = await this.exchangeRateService.getEffectiveRate({
      date: createDto.date,
      baseCurrency: 'USD',
      quoteCurrency: createDto.currency,
    });

    // Calculate USD amount
    const amountBaseUsd = toUSD(createDto.amount, createDto.currency, effectiveRate.rate);

    // Create receipt
    const receipt = this.receiptRepository.create({
      receiptId: createDto.receiptId,
      date: createDto.date,
      currency: createDto.currency,
      amount: createDto.amount,
      exrDate: effectiveRate.date,
      exrBaseCurrency: effectiveRate.baseCurrency,
      exrQuoteCurrency: effectiveRate.quoteCurrency,
      exrRate: effectiveRate.rate,
      exrSource: effectiveRate.source,
      amountBaseUsd,
    });

    const savedReceipt = await this.receiptRepository.save(receipt);

    return {
      receiptId: savedReceipt.receiptId,
      date: savedReceipt.date,
      currency: savedReceipt.currency,
      amount: savedReceipt.amount,
      exrAtReceipt: {
        date: savedReceipt.exrDate,
        baseCurrency: savedReceipt.exrBaseCurrency,
        quoteCurrency: savedReceipt.exrQuoteCurrency,
        rate: savedReceipt.exrRate,
        source: savedReceipt.exrSource,
      },
      amountBaseUsd: savedReceipt.amountBaseUsd,
    };
  }

  async getReceipt(receiptId: string): Promise<ReceiptResponseDto> {
    const receipt = await this.receiptRepository.findOne({
      where: { receiptId },
    });

    if (!receipt) {
      throw new NotFoundException('Receipt not found');
    }

    return {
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
    };
  }

  async getAllReceipts(): Promise<ReceiptResponseDto[]> {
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
} 