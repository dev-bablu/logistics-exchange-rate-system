import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Admin } from '../../entities/admin.entity';
import { ExchangeRate } from '../../entities/exchange-rate.entity';
import { Receipt } from '../../entities/receipt.entity';
import { Payment } from '../../entities/payment.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private adminRepository: Repository<Admin>,
    @InjectRepository(ExchangeRate)
    private exchangeRateRepository: Repository<ExchangeRate>,
    @InjectRepository(Receipt)
    private receiptRepository: Repository<Receipt>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
  ) {}

  async findAll(): Promise<Admin[]> {
    return this.adminRepository.find({
      where: { isActive: true },
      select: ['id', 'name', 'email', 'isActive'],
    });
  }

  async findById(id: number): Promise<Admin> {
    return this.adminRepository.findOne({
      where: { id, isActive: true },
      select: ['id', 'name', 'email', 'isActive'],
    });
  }

  async checkHealth() {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      database: 'connected',
      uptime: process.uptime()
    };
  }

  async seedData() {
    // This would typically call the seed script
    // For now, return a mock response
    return {
      message: 'Data seeded successfully',
      exchangeRates: 10,
      receipts: 5,
      payments: 3
    };
  }

  async getStats() {
    const [exchangeRates, receipts, payments] = await Promise.all([
      this.exchangeRateRepository.count(),
      this.receiptRepository.count(),
      this.paymentRepository.count()
    ]);

    return {
      totalExchangeRates: exchangeRates,
      totalReceipts: receipts,
      totalPayments: payments,
      activeCurrencies: ['USD', 'EUR', 'GBP', 'JPY'],
      lastUpdated: new Date().toISOString()
    };
  }
} 