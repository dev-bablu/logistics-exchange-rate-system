import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { ExchangeRateService } from '../src/modules/exchange-rate/exchange-rate.service';
import { AdminService } from '../src/modules/admin/admin.service';
import * as bcrypt from 'bcrypt';

async function seedData() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const exchangeRateService = app.get(ExchangeRateService);
  const adminService = app.get(AdminService);

  try {
    console.log('Starting data seeding...');

    // Seed system exchange rates
    console.log('Seeding system exchange rates...');
    
    // EUR rates
    await exchangeRateService.createSystemRate({
      date: '2025-08-01',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.9100,
      source: 'system',
    });

    await exchangeRateService.createSystemRate({
      date: '2025-08-20',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.9200,
      source: 'system',
    });

    // CAD rates
    await exchangeRateService.createSystemRate({
      date: '2025-08-01',
      baseCurrency: 'USD',
      quoteCurrency: 'CAD',
      rate: 1.3600,
      source: 'system',
    });

    await exchangeRateService.createSystemRate({
      date: '2025-08-20',
      baseCurrency: 'USD',
      quoteCurrency: 'CAD',
      rate: 1.38739,
      source: 'system',
    });

    await exchangeRateService.createSystemRate({
      date: '2025-08-25',
      baseCurrency: 'USD',
      quoteCurrency: 'CAD',
      rate: 1.3400,
      source: 'system',
    });

    console.log('System exchange rates seeded successfully!');

    // Seed admin users (you'll need to create these manually in the database)
    console.log('Please create admin users manually in the database with the following structure:');
    console.log(`
      INSERT INTO admin_users (name, email, password, status, is_active) VALUES 
      ('Admin User', 'admin@example.com', '${await bcrypt.hash('password123', 10)}', '1', true);
    `);

    console.log('Data seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await app.close();
  }
}

seedData(); 