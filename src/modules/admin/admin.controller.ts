import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AdminService } from './admin.service';

@ApiTags('admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('health')
  @ApiOperation({ summary: 'Check system health' })
  @ApiResponse({ 
    status: 200, 
    description: 'System health check successful',
    schema: {
      example: {
        status: 'healthy',
        timestamp: '2024-01-15T10:00:00Z',
        version: '1.0.0',
        database: 'connected',
        uptime: 3600
      }
    }
  })
  async checkHealth() {
    return this.adminService.checkHealth();
  }

  @Post('seed')
  @ApiOperation({ summary: 'Seed initial data' })
  @ApiResponse({ 
    status: 201, 
    description: 'Data seeded successfully',
    schema: {
      example: {
        message: 'Data seeded successfully',
        exchangeRates: 10,
        receipts: 5,
        payments: 3
      }
    }
  })
  async seedData() {
    return this.adminService.seedData();
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get system statistics' })
  @ApiResponse({ 
    status: 200, 
    description: 'System statistics retrieved successfully',
    schema: {
      example: {
        totalExchangeRates: 150,
        totalReceipts: 75,
        totalPayments: 60,
        activeCurrencies: ['USD', 'EUR', 'GBP', 'JPY'],
        lastUpdated: '2024-01-15T10:00:00Z'
      }
    }
  })
  async getStats() {
    return this.adminService.getStats();
  }
} 