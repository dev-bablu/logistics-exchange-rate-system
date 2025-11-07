import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { ReceiptService } from './receipt.service';
import { CreateReceiptDto, ReceiptResponseDto } from '../../dto/receipt.dto';

@ApiTags('receipts')
@Controller('receipts')
export class ReceiptController {
  constructor(private readonly receiptService: ReceiptService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new receipt' })
  @ApiResponse({ 
    status: 201, 
    description: 'Receipt created successfully',
    type: ReceiptResponseDto
  })
  async createReceipt(@Body() createDto: CreateReceiptDto) {
    return this.receiptService.createReceipt(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all receipts' })
  @ApiResponse({ 
    status: 200, 
    description: 'All receipts retrieved successfully',
    schema: {
      example: [
        {
          receiptId: 'REC-2024-001',
          date: '2024-01-15',
          currency: 'EUR',
          amount: 1000.50,
          exrAtReceipt: {
            date: '2024-01-15',
            baseCurrency: 'USD',
            quoteCurrency: 'EUR',
            rate: 0.85,
            source: 'ECB'
          },
          amountBaseUsd: 1176.47
        }
      ]
    }
  })
  async getAllReceipts() {
    return this.receiptService.getAllReceipts();
  }

  @Get(':receiptId')
  @ApiOperation({ summary: 'Get a specific receipt by ID' })
  @ApiParam({ name: 'receiptId', description: 'Receipt ID', example: 'REC-2024-001' })
  @ApiResponse({ 
    status: 200, 
    description: 'Receipt retrieved successfully',
    type: ReceiptResponseDto
  })
  async getReceipt(@Param('receiptId') receiptId: string) {
    return this.receiptService.getReceipt(receiptId);
  }
} 