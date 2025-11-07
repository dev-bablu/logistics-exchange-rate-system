import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../../entities/payment.entity';
import { Receipt } from '../../entities/receipt.entity';
import { CreatePaymentDto, PaymentResponseDto } from '../../dto/payment.dto';
import { ExchangeRateService } from '../exchange-rate/exchange-rate.service';
import { toUSD, realizedFxForPayment } from '../../common/utils/exchange-rate.utils';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Receipt)
    private receiptRepository: Repository<Receipt>,
    private exchangeRateService: ExchangeRateService,
  ) {}

  private calculateOptimalRate(
    receiptRate: number, 
    paymentAmount: number, 
    targetFxLoss: number = 0,
    strategy: 'MINIMIZE_LOSS' | 'BREAK_EVEN' | 'MAXIMIZE_GAIN' = 'BREAK_EVEN'
  ): number {
    // Calculate the rate that would result in the target FX loss
    // Formula: optimal_rate = receipt_rate - (target_fx_loss / payment_amount)
    
    switch (strategy) {
      case 'MINIMIZE_LOSS':
        // Use the receipt rate to minimize loss (no loss, no gain)
        return receiptRate;
      
      case 'BREAK_EVEN':
        // Calculate rate for zero FX impact
        return receiptRate - (targetFxLoss / paymentAmount);
      
      case 'MAXIMIZE_GAIN':
        // Use a rate slightly better than receipt rate for small gain
        const smallGain = 0.001; // $1 gain per 1000 EUR
        return receiptRate - (smallGain / paymentAmount);
      
      default:
        return receiptRate;
    }
  }

  private calculatePartialPaymentAmount(
    originalAmount: number,
    receiptRate: number,
    customRate: number,
    maxFxLoss: number,
    minPaymentPercentage: number = 0.5
  ): { adjustedAmount: number; actualFxLoss: number; paymentPercentage: number } {
    // Calculate the maximum amount that can be paid within the FX loss limit
    // Formula: max_amount = max_fx_loss / (1/receipt_rate - 1/custom_rate)
    
    const rateDifference = (1 / receiptRate) - (1 / customRate);
    const maxAmountWithinLimit = maxFxLoss / rateDifference;
    
    // Ensure we don't go below minimum payment percentage
    const minAmount = originalAmount * minPaymentPercentage;
    
    // Use the smaller of: max amount within limit or original amount
    const adjustedAmount = Math.min(maxAmountWithinLimit, originalAmount);
    
    // Ensure we don't go below minimum amount
    const finalAmount = Math.max(adjustedAmount, minAmount);
    
    // Calculate actual FX loss with adjusted amount
    const actualFxLoss = (finalAmount / receiptRate) - (finalAmount / customRate);
    
    // Calculate payment percentage
    const paymentPercentage = finalAmount / originalAmount;
    
    return {
      adjustedAmount: finalAmount,
      actualFxLoss: actualFxLoss,
      paymentPercentage: paymentPercentage
    };
  }

  private handleFxLoss(
    fxRealizedUsd: number,
    handling: string,
    maxFxLoss?: number,
    autoAdjustRate?: boolean,
    receiptRate?: number,
    currentRate?: number,
    paymentAmount?: number,
    autoAdjustStrategy?: 'MINIMIZE_LOSS' | 'BREAK_EVEN' | 'MAXIMIZE_GAIN',
    minPaymentPercentage?: number
  ): { 
    shouldProceed: boolean; 
    warning?: string; 
    adjustedRate?: number; 
    strategy?: string;
    adjustedAmount?: number;
    actualFxLoss?: number;
    paymentPercentage?: number;
  } {
    const actualLoss = Math.abs(fxRealizedUsd);

    switch (handling) {
      case 'ALLOW_LOSS':
        return { shouldProceed: true };

      case 'PREVENT_LOSS':
        if (maxFxLoss && actualLoss > maxFxLoss) {
          throw new BadRequestException(
            `FX loss of $${actualLoss.toFixed(2)} exceeds maximum allowed loss of $${maxFxLoss.toFixed(2)}`
          );
        }
        return { shouldProceed: true };

      case 'WARN_LOSS':
        if (maxFxLoss && actualLoss > maxFxLoss) {
          return {
            shouldProceed: true,
            warning: `FX loss of $${actualLoss.toFixed(2)} exceeds recommended threshold of $${maxFxLoss.toFixed(2)}`
          };
        }
        return { shouldProceed: true };

      case 'AUTO_ADJUST':
        if (autoAdjustRate && receiptRate && currentRate && paymentAmount) {
          const strategy = autoAdjustStrategy || 'BREAK_EVEN';
          
          // Calculate optimal rate based on strategy
          const optimalRate = this.calculateOptimalRate(receiptRate, paymentAmount, 0, strategy);
          
          // Ensure the adjusted rate is not worse than the original custom rate
          const finalRate = Math.max(optimalRate, currentRate);
          
          let strategyDescription = '';
          switch (strategy) {
            case 'MINIMIZE_LOSS':
              strategyDescription = 'minimize FX loss';
              break;
            case 'BREAK_EVEN':
              strategyDescription = 'achieve break-even (no FX loss)';
              break;
            case 'MAXIMIZE_GAIN':
              strategyDescription = 'achieve small FX gain';
              break;
          }
          
          return {
            shouldProceed: true,
            adjustedRate: finalRate,
            strategy: strategy,
            warning: `Rate adjusted from ${currentRate} to ${finalRate.toFixed(6)} to ${strategyDescription}`
          };
        }
        return { shouldProceed: true };

      case 'PARTIAL_PAYMENT':
        if (maxFxLoss && receiptRate && currentRate && paymentAmount) {
          const minPercentage = minPaymentPercentage || 0.5;
          
          // Calculate partial payment amount
          const partialPayment = this.calculatePartialPaymentAmount(
            paymentAmount,
            receiptRate,
            currentRate,
            maxFxLoss,
            minPercentage
          );
          
          let warning = '';
          if (partialPayment.paymentPercentage < 1) {
            warning = `Payment amount adjusted from €${paymentAmount} to €${partialPayment.adjustedAmount.toFixed(2)} (${(partialPayment.paymentPercentage * 100).toFixed(1)}%) to limit FX loss to $${maxFxLoss.toFixed(2)}. Custom rate ${currentRate} maintained.`;
          }
          
          return {
            shouldProceed: true,
            adjustedAmount: partialPayment.adjustedAmount,
            actualFxLoss: partialPayment.actualFxLoss,
            paymentPercentage: partialPayment.paymentPercentage,
            warning: warning
          };
        }
        return { shouldProceed: true };

      default:
        return { shouldProceed: true };
    }
  }

  async createPayment(createDto: CreatePaymentDto): Promise<PaymentResponseDto> {
    // Verify receipt exists
    const receipt = await this.receiptRepository.findOne({
      where: { receiptId: createDto.receiptId },
    });

    if (!receipt) {
      throw new NotFoundException('Receipt not found');
    }

    let effectiveRate;
    let fxLossInfo: any = {};

    // Priority 1: Custom Rate (highest priority)
    if (createDto.customRate !== undefined) {
      effectiveRate = {
        date: createDto.date,
        baseCurrency: 'USD',
        quoteCurrency: createDto.currency,
        rate: createDto.customRate,
        source: createDto.customRateSource || 'CUSTOM',
        version: null,
        isOverride: true,
      };

      // Calculate potential FX loss with custom rate
      const potentialFxLoss = realizedFxForPayment({
        paidForeign: createDto.amount,
        receiptRate: receipt.exrRate,
        payRate: createDto.customRate,
      });

      // Handle FX loss based on business logic
      const fxLossHandling = createDto.fxLossHandling || 'ALLOW_LOSS';
      const fxLossResult = this.handleFxLoss(
        potentialFxLoss,
        fxLossHandling,
        createDto.maxFxLoss,
        createDto.autoAdjustRate,
        receipt.exrRate,
        createDto.customRate,
        createDto.amount,
        createDto.autoAdjustStrategy,
        createDto.minPaymentPercentage
      );

      if (!fxLossResult.shouldProceed) {
        throw new BadRequestException('Payment rejected due to FX loss handling rules');
      }

      // Use adjusted rate if provided
      if (fxLossResult.adjustedRate) {
        effectiveRate.rate = fxLossResult.adjustedRate;
        effectiveRate.source = `${effectiveRate.source}_ADJUSTED`;
      }

      // Use adjusted amount if provided (for partial payments)
      const finalAmount = fxLossResult.adjustedAmount || createDto.amount;

      // Prepare FX loss info for response
      fxLossInfo = {
        handling: fxLossHandling,
        maxAllowed: createDto.maxFxLoss,
        actualLoss: Math.abs(potentialFxLoss),
        warning: fxLossResult.warning,
        adjustedRate: fxLossResult.adjustedRate,
        strategy: fxLossResult.strategy,
        adjustedAmount: fxLossResult.adjustedAmount,
        actualFxLoss: fxLossResult.actualFxLoss,
        paymentPercentage: fxLossResult.paymentPercentage
      };

      // Calculate USD amount with final amount (original or adjusted)
      const amountBaseUsd = toUSD(finalAmount, createDto.currency, effectiveRate.rate);

      // Calculate FX realized gain/loss with final amount
      const fxRealizedUsd = realizedFxForPayment({
        paidForeign: finalAmount,
        receiptRate: receipt.exrRate,
        payRate: effectiveRate.rate,
      });

      // Create payment with final amount
      const payment = this.paymentRepository.create({
        paymentId: createDto.paymentId,
        receiptId: createDto.receiptId,
        date: createDto.date,
        currency: createDto.currency,
        amount: finalAmount, // Use adjusted amount if partial payment
        exrDate: effectiveRate.date,
        exrBaseCurrency: effectiveRate.baseCurrency,
        exrQuoteCurrency: effectiveRate.quoteCurrency,
        exrRate: effectiveRate.rate,
        exrSource: effectiveRate.source,
        exrVersion: effectiveRate.version,
        amountBaseUsd,
        fxRealizedUsd,
      });

      const savedPayment = await this.paymentRepository.save(payment);

      return {
        paymentId: savedPayment.paymentId,
        receiptId: savedPayment.receiptId,
        date: savedPayment.date,
        currency: savedPayment.currency,
        amount: savedPayment.amount,
        exrUsed: {
          date: savedPayment.exrDate,
          baseCurrency: savedPayment.exrBaseCurrency,
          quoteCurrency: savedPayment.exrQuoteCurrency,
          rate: savedPayment.exrRate,
          source: savedPayment.exrSource,
          version: savedPayment.exrVersion,
        },
        amountBaseUsd: savedPayment.amountBaseUsd,
        fxRealizedUsd: savedPayment.fxRealizedUsd,
        fxLossInfo: Object.keys(fxLossInfo).length > 0 ? fxLossInfo : undefined,
      };
    } else {
      // Priority 2: Preferred Version or System Rate
      effectiveRate = await this.exchangeRateService.getEffectiveRate({
        date: createDto.date,
        baseCurrency: 'USD',
        quoteCurrency: createDto.currency,
        preferredVersion: createDto.preferredVersion,
      });

      // Calculate USD amount
      const amountBaseUsd = toUSD(createDto.amount, createDto.currency, effectiveRate.rate);

      // Calculate FX realized gain/loss
      const fxRealizedUsd = realizedFxForPayment({
        paidForeign: createDto.amount,
        receiptRate: receipt.exrRate,
        payRate: effectiveRate.rate,
      });

      // Create payment
      const payment = this.paymentRepository.create({
        paymentId: createDto.paymentId,
        receiptId: createDto.receiptId,
        date: createDto.date,
        currency: createDto.currency,
        amount: createDto.amount,
        exrDate: effectiveRate.date,
        exrBaseCurrency: effectiveRate.baseCurrency,
        exrQuoteCurrency: effectiveRate.quoteCurrency,
        exrRate: effectiveRate.rate,
        exrSource: effectiveRate.source,
        exrVersion: effectiveRate.version,
        amountBaseUsd,
        fxRealizedUsd,
      });

      const savedPayment = await this.paymentRepository.save(payment);

      return {
        paymentId: savedPayment.paymentId,
        receiptId: savedPayment.receiptId,
        date: savedPayment.date,
        currency: savedPayment.currency,
        amount: savedPayment.amount,
        exrUsed: {
          date: savedPayment.exrDate,
          baseCurrency: savedPayment.exrBaseCurrency,
          quoteCurrency: savedPayment.exrQuoteCurrency,
          rate: savedPayment.exrRate,
          source: savedPayment.exrSource,
          version: savedPayment.exrVersion,
        },
        amountBaseUsd: savedPayment.amountBaseUsd,
        fxRealizedUsd: savedPayment.fxRealizedUsd,
        fxLossInfo: Object.keys(fxLossInfo).length > 0 ? fxLossInfo : undefined,
      };
    }
  }

  async createPaymentWithCustomRate(createDto: CreatePaymentDto): Promise<PaymentResponseDto> {
    // This method is now deprecated - use createPayment instead
    return this.createPayment(createDto);
  }

  async getPayment(paymentId: string): Promise<PaymentResponseDto> {
    const payment = await this.paymentRepository.findOne({
      where: { paymentId },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return {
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
    };
  }

  async getPaymentsByReceipt(receiptId: string): Promise<PaymentResponseDto[]> {
    const payments = await this.paymentRepository.find({
      where: { receiptId },
      order: { date: 'ASC' },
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

  async getAllPayments(): Promise<PaymentResponseDto[]> {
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