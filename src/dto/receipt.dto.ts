import { IsString, IsNumber, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateReceiptDto {
  @ApiProperty({
    description: 'Unique identifier for the receipt',
    example: 'REC-2024-001'
  })
  @IsString()
  receiptId: string;

  @ApiProperty({
    description: 'The date of the receipt (YYYY-MM-DD format)',
    example: '2024-01-15'
  })
  @IsDateString()
  date: string;

  @ApiProperty({
    description: 'The currency of the receipt',
    example: 'EUR'
  })
  @IsString()
  currency: string;

  @ApiProperty({
    description: 'The amount of the receipt',
    example: 1000.50
  })
  @IsNumber()
  amount: number;
}

export class ReceiptResponseDto {
  @ApiProperty({
    description: 'Unique identifier for the receipt',
    example: 'REC-2024-001'
  })
  receiptId: string;

  @ApiProperty({
    description: 'The date of the receipt',
    example: '2024-01-15'
  })
  date: string;

  @ApiProperty({
    description: 'The currency of the receipt',
    example: 'EUR'
  })
  currency: string;

  @ApiProperty({
    description: 'The amount of the receipt',
    example: 1000.50
  })
  amount: number;

  @ApiProperty({
    description: 'Exchange rate information at the time of receipt',
    example: {
      date: '2024-01-15',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.85,
      source: 'ECB'
    }
  })
  exrAtReceipt: {
    date: string;
    baseCurrency: string;
    quoteCurrency: string;
    rate: number;
    source: string;
  };

  @ApiProperty({
    description: 'Amount converted to USD base currency',
    example: 1176.47
  })
  amountBaseUsd: number;
} 