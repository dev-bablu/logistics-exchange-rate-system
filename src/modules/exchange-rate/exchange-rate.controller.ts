import { Controller, Get, Post, Body, Param, Query } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from "@nestjs/swagger";
import { ExchangeRateService } from "./exchange-rate.service";
import { CreateExchangeRateDto, CreateExchangeRateOverrideDto, GetExchangeRateDto } from "../../dto/exchange-rate.dto";

@ApiTags('exchange-rates')
@Controller("exchange-rates")
export class ExchangeRateController {
  constructor(private readonly exchangeRateService: ExchangeRateService) {}

  @Post("system")
  @ApiOperation({ summary: 'Create a system exchange rate (prevents duplicates)' })
  @ApiResponse({ 
    status: 201, 
    description: 'System exchange rate created or updated successfully',
    schema: {
      example: {
        id: 1,
        date: '2024-01-15',
        baseCurrency: 'USD',
        quoteCurrency: 'EUR',
        rate: 0.85,
        source: 'ECB',
        version: 1,
        active: true,
        createdAt: '2024-01-15T10:00:00Z',
        message: 'Rate created successfully',
        isDuplicate: false
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rate already exists with same value (no duplicate created)',
    schema: {
      example: {
        id: 1,
        date: '2024-01-15',
        baseCurrency: 'USD',
        quoteCurrency: 'EUR',
        rate: 0.85,
        source: 'ECB',
        version: 1,
        active: true,
        createdAt: '2024-01-15T10:00:00Z',
        message: 'Rate already exists with same value',
        isDuplicate: true
      }
    }
  })
  async createSystemRate(@Body() createDto: CreateExchangeRateDto) {
    return this.exchangeRateService.createSystemRate(createDto);
  }

  @Post("override")
  @ApiOperation({ summary: 'Create an exchange rate override (prevents duplicates)' })
  @ApiResponse({ 
    status: 201, 
    description: 'Exchange rate override created or updated successfully',
    schema: {
      example: {
        id: 2,
        date: '2024-01-15',
        baseCurrency: 'USD',
        quoteCurrency: 'EUR',
        rate: 0.87,
        source: 'OVERRIDE',
        version: 2,
        active: true,
        overriddenById: 1,
        reason: 'Special client rate',
        createdAt: '2024-01-15T11:00:00Z',
        message: 'Override rate created successfully',
        isDuplicate: false
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Override rate already exists with same value (no duplicate created)',
    schema: {
      example: {
        id: 2,
        date: '2024-01-15',
        baseCurrency: 'USD',
        quoteCurrency: 'EUR',
        rate: 0.87,
        source: 'OVERRIDE',
        version: 2,
        active: true,
        overriddenById: 1,
        reason: 'Special client rate',
        createdAt: '2024-01-15T11:00:00Z',
        message: 'Override rate already exists with same value',
        isDuplicate: true
      }
    }
  })
  async createOverride(@Body() createDto: CreateExchangeRateOverrideDto) {
    return this.exchangeRateService.createOverride(createDto);
  }

  @Get("effective")
  @ApiOperation({ summary: 'Get effective exchange rate for a currency pair (latest active rate)' })
  @ApiQuery({ name: 'baseCurrency', description: 'Base currency code', example: 'USD' })
  @ApiQuery({ name: 'quoteCurrency', description: 'Quote currency code', example: 'EUR' })
  @ApiQuery({ name: 'date', description: 'Date in YYYY-MM-DD format (optional, for backward compatibility)', required: false, example: '2024-01-15' })
  @ApiQuery({ name: 'preferredVersion', description: 'Preferred version (optional)', required: false, example: 2 })
  @ApiResponse({ 
    status: 200, 
    description: 'Effective exchange rate retrieved successfully',
    schema: {
      example: {
        date: '2024-01-15',
        baseCurrency: 'USD',
        quoteCurrency: 'EUR',
        rate: 0.87,
        source: 'OVERRIDE',
        version: 2,
        isOverride: true
      }
    }
  })
  async getEffectiveRate(@Query() query: GetExchangeRateDto) {
    return this.exchangeRateService.getEffectiveRate(query);
  }

  @Get("active/:date")
  @ApiOperation({ summary: 'Get all active exchange rates for a specific date' })
  @ApiParam({ name: 'date', description: 'Date in YYYY-MM-DD format', example: '2024-01-15' })
  @ApiResponse({ 
    status: 200, 
    description: 'Active exchange rates retrieved successfully',
    schema: {
      example: [
        {
          baseCurrency: 'USD',
          quoteCurrency: 'EUR',
          rate: 0.87,
          source: 'OVERRIDE',
          version: 2
        },
        {
          baseCurrency: 'USD',
          quoteCurrency: 'GBP',
          rate: 0.78,
          source: 'ECB',
          version: 1
        }
      ]
    }
  })
  async getActiveRates(@Param("date") date: string) {
    return this.exchangeRateService.getActiveRates(date);
  }

  @Get("all/:date")
  @ApiOperation({ summary: 'Get all exchange rates (including inactive) for a specific date' })
  @ApiParam({ name: 'date', description: 'Date in YYYY-MM-DD format', example: '2024-01-15' })
  @ApiResponse({ 
    status: 200, 
    description: 'All exchange rates retrieved successfully',
    schema: {
      example: [
        {
          id: 1,
          date: '2024-01-15',
          baseCurrency: 'USD',
          quoteCurrency: 'EUR',
          rate: 0.85,
          source: 'ECB',
          version: 1,
          isActive: false
        },
        {
          id: 2,
          date: '2024-01-15',
          baseCurrency: 'USD',
          quoteCurrency: 'EUR',
          rate: 0.87,
          source: 'OVERRIDE',
          version: 2,
          isActive: true
        }
      ]
    }
  })
  async getAllRates(@Param("date") date: string) {
    return this.exchangeRateService.getAllRates(date);
  }

  @Get("history/:date/:baseCurrency/:quoteCurrency")
  @ApiOperation({ summary: 'Get exchange rate history for a specific currency pair and date' })
  @ApiParam({ name: 'date', description: 'Date in YYYY-MM-DD format', example: '2024-01-15' })
  @ApiParam({ name: 'baseCurrency', description: 'Base currency code', example: 'USD' })
  @ApiParam({ name: 'quoteCurrency', description: 'Quote currency code', example: 'EUR' })
  @ApiResponse({ 
    status: 200, 
    description: 'Exchange rate history retrieved successfully',
    schema: {
      example: [
        {
          id: 1,
          date: '2024-01-15',
          baseCurrency: 'USD',
          quoteCurrency: 'EUR',
          rate: 0.85,
          source: 'ECB',
          version: 1,
          createdAt: '2024-01-15T10:00:00Z'
        },
        {
          id: 2,
          date: '2024-01-15',
          baseCurrency: 'USD',
          quoteCurrency: 'EUR',
          rate: 0.87,
          source: 'OVERRIDE',
          version: 2,
          overriddenById: 1,
          reason: 'Special client rate',
          createdAt: '2024-01-15T11:00:00Z'
        }
      ]
    }
  })
  async getRateHistory(
    @Param("date") date: string, 
    @Param("baseCurrency") baseCurrency: string, 
    @Param("quoteCurrency") quoteCurrency: string
  ) {
    return this.exchangeRateService.getRateHistory(date, baseCurrency, quoteCurrency);
  }

  @Post("cleanup")
  @ApiOperation({ summary: 'Clean up duplicate active exchange rates' })
  @ApiResponse({ 
    status: 200, 
    description: 'Duplicate records cleaned up successfully',
    schema: {
      example: {
        message: 'Cleaned up 5 duplicate active records',
        cleanedCount: 5
      }
    }
  })
  async cleanupDuplicateRates() {
    return this.exchangeRateService.cleanupDuplicateActiveRates();
  }
}
