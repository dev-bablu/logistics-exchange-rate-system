import { IsString, IsNumber, IsDateString, IsOptional } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateExchangeRateDto {
  @ApiProperty({
    description: 'The date for the exchange rate (YYYY-MM-DD format)',
    example: '2024-01-15'
  })
  @IsDateString()
  date: string;

  @ApiProperty({
    description: 'The base currency code',
    example: 'USD'
  })
  @IsString()
  baseCurrency: string;

  @ApiProperty({
    description: 'The quote currency code',
    example: 'EUR'
  })
  @IsString()
  quoteCurrency: string;

  @ApiProperty({
    description: 'The exchange rate value',
    example: 0.85
  })
  @IsNumber()
  rate: number;

  @ApiPropertyOptional({
    description: 'The source of the exchange rate',
    example: 'ECB'
  })
  @IsOptional()
  @IsString()
  source?: string;
}

export class CreateExchangeRateOverrideDto {
  @ApiProperty({
    description: 'The date for the exchange rate override (YYYY-MM-DD format)',
    example: '2024-01-15'
  })
  @IsDateString()
  date: string;

  @ApiProperty({
    description: 'The base currency code',
    example: 'USD'
  })
  @IsString()
  baseCurrency: string;

  @ApiProperty({
    description: 'The quote currency code',
    example: 'EUR'
  })
  @IsString()
  quoteCurrency: string;

  @ApiProperty({
    description: 'The override exchange rate value',
    example: 0.87
  })
  @IsNumber()
  rate: number;

  @ApiProperty({
    description: 'The ID of the admin who created the override',
    example: 1
  })
  @IsNumber()
  overriddenById: number;

  @ApiPropertyOptional({
    description: 'The reason for the override',
    example: 'Special client rate'
  })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class GetExchangeRateDto {
  @ApiPropertyOptional({
    description: 'The date for the exchange rate (YYYY-MM-DD format) - optional for effective rate queries',
    example: '2024-01-15'
  })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiProperty({
    description: 'The base currency code',
    example: 'USD'
  })
  @IsString()
  baseCurrency: string;

  @ApiProperty({
    description: 'The quote currency code',
    example: 'EUR'
  })
  @IsString()
  quoteCurrency: string;

  @ApiPropertyOptional({
    description: 'Preferred version of the rate (optional)',
    example: 2
  })
  @IsOptional()
  @IsNumber()
  preferredVersion?: number;
}
