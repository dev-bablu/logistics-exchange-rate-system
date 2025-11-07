import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { CreatePaymentDto, PaymentResponseDto } from '../../dto/payment.dto';

@ApiTags('payments')
@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  @ApiOperation({ 
    summary: 'Create a new payment with flexible rate options',
    description: 'Supports custom rates, preferred versions, and system rates in a single endpoint'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Payment created successfully',
    schema: {
      example: {
        paymentId: 'PAY-2024-001',
        receiptId: 'REC-2024-001',
        date: '2024-01-15',
        currency: 'EUR',
        amount: 1000.50,
        exrUsed: {
          date: '2024-01-15',
          baseCurrency: 'USD',
          quoteCurrency: 'EUR',
          rate: 0.85,
          source: 'ECB',
          version: 1
        },
        amountBaseUsd: 1176.47,
        fxRealizedUsd: 23.53
      }
    }
  })
  async createPayment(@Body() createDto: CreatePaymentDto): Promise<PaymentResponseDto> {
    return this.paymentService.createPayment(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all payments' })
  @ApiResponse({ 
    status: 200, 
    description: 'All payments retrieved successfully',
    schema: {
      example: [
        {
          paymentId: 'PAY-2024-001',
          receiptId: 'REC-2024-001',
          date: '2024-01-15',
          currency: 'EUR',
          amount: 1000.50,
          exrUsed: {
            date: '2024-01-15',
            baseCurrency: 'USD',
            quoteCurrency: 'EUR',
            rate: 0.85,
            source: 'ECB',
            version: 1
          },
          amountBaseUsd: 1176.47,
          fxRealizedUsd: 23.53
        }
      ]
    }
  })
  async getAllPayments() {
    return this.paymentService.getAllPayments();
  }

  @Get(':paymentId')
  @ApiOperation({ summary: 'Get a specific payment by ID' })
  @ApiParam({ name: 'paymentId', description: 'Payment ID', example: 'PAY-2024-001' })
  @ApiResponse({ 
    status: 200, 
    description: 'Payment retrieved successfully',
    schema: {
      example: {
        paymentId: 'PAY-2024-001',
        receiptId: 'REC-2024-001',
        date: '2024-01-15',
        currency: 'EUR',
        amount: 1000.50,
        exrUsed: {
          date: '2024-01-15',
          baseCurrency: 'USD',
          quoteCurrency: 'EUR',
          rate: 0.85,
          source: 'ECB',
          version: 1
        },
        amountBaseUsd: 1176.47,
        fxRealizedUsd: 23.53
      }
    }
  })
  async getPayment(@Param('paymentId') paymentId: string) {
    return this.paymentService.getPayment(paymentId);
  }

  @Get('receipt/:receiptId')
  @ApiOperation({ summary: 'Get all payments for a specific receipt' })
  @ApiParam({ name: 'receiptId', description: 'Receipt ID', example: 'REC-2024-001' })
  @ApiResponse({ 
    status: 200, 
    description: 'Payments for receipt retrieved successfully',
    schema: {
      example: [
        {
          paymentId: 'PAY-2024-001',
          receiptId: 'REC-2024-001',
          date: '2024-01-15',
          currency: 'EUR',
          amount: 1000.50,
          exrUsed: {
            date: '2024-01-15',
            baseCurrency: 'USD',
            quoteCurrency: 'EUR',
            rate: 0.85,
            source: 'ECB',
            version: 1
          },
          amountBaseUsd: 1176.47,
          fxRealizedUsd: 23.53
        }
      ]
    }
  })
  async getPaymentsByReceipt(@Param('receiptId') receiptId: string) {
    return this.paymentService.getPaymentsByReceipt(receiptId);
  }
} 