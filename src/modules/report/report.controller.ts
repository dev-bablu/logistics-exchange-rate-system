import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ReportService } from './report.service';

@ApiTags('reports')
@Controller('reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get('fx')
  @ApiOperation({ summary: 'Generate FX (Foreign Exchange) report' })
  @ApiResponse({ 
    status: 200, 
    description: 'FX report generated successfully',
    schema: {
      example: {
        totalFxGain: 150.25,
        totalFxLoss: -75.50,
        netFxPosition: 74.75,
        currencyBreakdown: [
          {
            currency: 'EUR',
            totalGain: 100.00,
            totalLoss: -25.00,
            netPosition: 75.00
          },
          {
            currency: 'GBP',
            totalGain: 50.25,
            totalLoss: -50.50,
            netPosition: -0.25
          }
        ],
        dateRange: {
          from: '2024-01-01',
          to: '2024-01-31'
        }
      }
    }
  })
  async generateFxReport() {
    return this.reportService.generateFxReport();
  }

  @Get('receipts')
  @ApiOperation({ summary: 'Generate receipts report' })
  @ApiResponse({ 
    status: 200, 
    description: 'Receipts report generated successfully',
    schema: {
      example: {
        totalReceipts: 150,
        totalAmount: 50000.00,
        currencyBreakdown: [
          {
            currency: 'EUR',
            count: 100,
            totalAmount: 35000.00,
            totalAmountUsd: 41176.47
          },
          {
            currency: 'GBP',
            count: 50,
            totalAmount: 15000.00,
            totalAmountUsd: 19230.77
          }
        ],
        dateRange: {
          from: '2024-01-01',
          to: '2024-01-31'
        }
      }
    }
  })
  async generateReceiptReport() {
    return this.reportService.generateReceiptReport();
  }

  @Get('payments')
  @ApiOperation({ summary: 'Generate payments report' })
  @ApiResponse({ 
    status: 200, 
    description: 'Payments report generated successfully',
    schema: {
      example: {
        totalPayments: 120,
        totalAmount: 45000.00,
        currencyBreakdown: [
          {
            currency: 'EUR',
            count: 80,
            totalAmount: 30000.00,
            totalAmountUsd: 35294.12
          },
          {
            currency: 'GBP',
            count: 40,
            totalAmount: 15000.00,
            totalAmountUsd: 19230.77
          }
        ],
        dateRange: {
          from: '2024-01-01',
          to: '2024-01-31'
        }
      }
    }
  })
  async generatePaymentReport() {
    return this.reportService.generatePaymentReport();
  }
} 