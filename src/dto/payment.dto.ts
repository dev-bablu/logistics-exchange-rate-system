import { IsString, IsNumber, IsDateString, IsOptional, ValidateIf, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePaymentDto {
  @ApiProperty({
    description: 'Unique identifier for the payment',
    example: 'PAY-2024-001'
  })
  @IsString()
  paymentId: string;

  @ApiProperty({
    description: 'Reference to the associated receipt',
    example: 'REC-2024-001'
  })
  @IsString()
  receiptId: string;

  @ApiProperty({
    description: 'The date of the payment (YYYY-MM-DD format)',
    example: '2024-01-15'
  })
  @IsDateString()
  date: string;

  @ApiProperty({
    description: 'The currency of the payment',
    example: 'EUR'
  })
  @IsString()
  currency: string;

  @ApiProperty({
    description: 'The amount of the payment',
    example: 1000.50
  })
  @IsNumber()
  amount: number;

  @ApiPropertyOptional({
    description: 'Custom exchange rate to use (overrides all other rate options)',
    example: 0.87
  })
  @IsOptional()
  @IsNumber()
  customRate?: number;

  @ApiPropertyOptional({
    description: 'Source for the custom rate (required if customRate is provided)',
    example: 'SPECIAL_CLIENT'
  })
  @ValidateIf(o => o.customRate !== undefined)
  @IsString()
  customRateSource?: string;

  @ApiPropertyOptional({
    description: 'Preferred exchange rate version to use (if customRate is not provided)',
    example: 2
  })
  @ValidateIf(o => o.customRate === undefined)
  @IsOptional()
  @IsNumber()
  preferredVersion?: number;

  @ApiPropertyOptional({
    description: 'Business logic for handling FX losses. Options: "ALLOW_LOSS", "PREVENT_LOSS", "WARN_LOSS", "AUTO_ADJUST", "PARTIAL_PAYMENT"',
    example: 'WARN_LOSS'
  })
  @IsOptional()
  @IsString()
  fxLossHandling?: 'ALLOW_LOSS' | 'PREVENT_LOSS' | 'WARN_LOSS' | 'AUTO_ADJUST' | 'PARTIAL_PAYMENT';

  @ApiPropertyOptional({
    description: 'Maximum allowed FX loss in USD (used with PREVENT_LOSS, WARN_LOSS, or PARTIAL_PAYMENT)',
    example: 50.00
  })
  @ValidateIf(o => o.fxLossHandling === 'PREVENT_LOSS' || o.fxLossHandling === 'WARN_LOSS' || o.fxLossHandling === 'PARTIAL_PAYMENT')
  @IsOptional()
  @IsNumber()
  maxFxLoss?: number;

  @ApiPropertyOptional({
    description: 'Whether to automatically adjust the custom rate to minimize FX loss',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  autoAdjustRate?: boolean;

  @ApiPropertyOptional({
    description: 'Strategy for auto-adjusting rates. Options: "MINIMIZE_LOSS", "BREAK_EVEN", "MAXIMIZE_GAIN"',
    example: 'BREAK_EVEN'
  })
  @ValidateIf(o => o.autoAdjustRate === true)
  @IsOptional()
  @IsString()
  autoAdjustStrategy?: 'MINIMIZE_LOSS' | 'BREAK_EVEN' | 'MAXIMIZE_GAIN';

  @ApiPropertyOptional({
    description: 'Minimum payment amount as percentage of original amount (used with PARTIAL_PAYMENT)',
    example: 0.8
  })
  @ValidateIf(o => o.fxLossHandling === 'PARTIAL_PAYMENT')
  @IsOptional()
  @IsNumber()
  minPaymentPercentage?: number;
}

export class CreatePaymentWithCustomRateDto {
  @ApiProperty({
    description: 'Unique identifier for the payment',
    example: 'PAY-2024-001'
  })
  @IsString()
  paymentId: string;

  @ApiProperty({
    description: 'Reference to the associated receipt',
    example: 'REC-2024-001'
  })
  @IsString()
  receiptId: string;

  @ApiProperty({
    description: 'The date of the payment (YYYY-MM-DD format)',
    example: '2024-01-15'
  })
  @IsDateString()
  date: string;

  @ApiProperty({
    description: 'The currency of the payment',
    example: 'EUR'
  })
  @IsString()
  currency: string;

  @ApiProperty({
    description: 'The amount of the payment',
    example: 1000.50
  })
  @IsNumber()
  amount: number;

  @ApiPropertyOptional({
    description: 'Custom exchange rate to use (overrides system rate)',
    example: 0.87
  })
  @IsOptional()
  @IsNumber()
  customRate?: number;

  @ApiPropertyOptional({
    description: 'Source for the custom rate',
    example: 'CUSTOM'
  })
  @IsOptional()
  @IsString()
  customRateSource?: string;

  @ApiPropertyOptional({
    description: 'Preferred exchange rate version to use (if not using custom rate)',
    example: 2
  })
  @IsOptional()
  @IsNumber()
  preferredVersion?: number;
}

export class PaymentResponseDto {
  @ApiProperty({
    description: 'Unique identifier for the payment',
    example: 'PAY-2024-001'
  })
  paymentId: string;

  @ApiProperty({
    description: 'Reference to the associated receipt',
    example: 'REC-2024-001'
  })
  receiptId: string;

  @ApiProperty({
    description: 'The date of the payment',
    example: '2024-01-15'
  })
  date: string;

  @ApiProperty({
    description: 'The currency of the payment',
    example: 'EUR'
  })
  currency: string;

  @ApiProperty({
    description: 'The amount of the payment',
    example: 1000.50
  })
  amount: number;

  @ApiProperty({
    description: 'Exchange rate information used for conversion',
    example: {
      date: '2024-01-15',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.85,
      source: 'ECB',
      version: 1
    }
  })
  exrUsed: {
    date: string;
    baseCurrency: string;
    quoteCurrency: string;
    rate: number;
    source: string;
    version?: number;
  };

  @ApiProperty({
    description: 'Amount converted to USD base currency',
    example: 1176.47
  })
  amountBaseUsd: number;

  @ApiProperty({
    description: 'Realized FX gain/loss in USD',
    example: 23.53
  })
  fxRealizedUsd: number;

  @ApiPropertyOptional({
    description: 'FX loss handling information',
    example: {
      handling: 'WARN_LOSS',
      maxAllowed: 50.00,
      actualLoss: 27.05,
      warning: 'FX loss exceeds recommended threshold'
    }
  })
  fxLossInfo?: {
    handling: string;
    maxAllowed?: number;
    actualLoss: number;
    warning?: string;
    adjustedRate?: number;
  };
} 