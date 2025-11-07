import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  app.enableCors();
  
  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Exchange Rate System API')
    .setDescription('A comprehensive API for managing exchange rates, payments, and receipts with multi-currency support')
    .setVersion('1.0')
    .addTag('exchange-rates', 'Operations related to exchange rate management')
    .addTag('payments', 'Operations related to payment processing')
    .addTag('receipts', 'Operations related to receipt management')
    .addTag('reports', 'Operations related to reporting and analytics')
    .addTag('admin', 'Administrative operations')
    .addBearerAuth()
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
  
  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Swagger documentation is available at: http://localhost:${port}/api`);
}
bootstrap(); 