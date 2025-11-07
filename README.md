# Exchange Rate Management System

A comprehensive NestJS application for managing exchange rates, receipts, payments, and generating FX gain/loss reports with multi-currency support.

## Features

- **Multi-Currency Support**: USD base currency with support for EUR, CAD, and other currencies
- **Exchange Rate Management**: System rates and manual overrides with versioning
- **Receipt Management**: Create receipts with locked exchange rates
- **Payment Processing**: Process payments with flexible exchange rate selection
- **FX Gain/Loss Reporting**: Comprehensive reporting for realized FX gains/losses
- **Admin Management**: User management for rate overrides

## Technology Stack

- **Backend**: NestJS with TypeScript
- **Database**: MySQL with TypeORM
- **Authentication**: bcrypt for password hashing
- **Validation**: class-validator for DTO validation

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd exchange-rate-system
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp env.example .env
# Edit .env with your database credentials
```

4. Create MySQL database:
```sql
CREATE DATABASE exchange_rate_system;
```

5. Run the application:
```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## Database Schema

### Core Entities

#### ExchangeRate
- System exchange rates for specific dates
- Base currency (USD) to quote currency conversion rates

#### ExchangeRateOverride
- Manual rate overrides with versioning
- Tracks who made the override and when
- Includes reason for override

#### Receipt
- Receipts created with locked exchange rates
- Stores original exchange rate context
- Calculates USD equivalent amounts

#### Payment
- Payments against receipts
- Flexible exchange rate selection (system or override)
- Calculates realized FX gain/loss

#### Admin
- User management for system administration
- Tracks who made rate overrides

## API Documentation

The API includes comprehensive Swagger documentation for interactive testing and exploration.

### Accessing Swagger UI

Once the application is running, you can access the interactive API documentation at:

```
http://localhost:3000/api
```

The Swagger interface provides:
- Interactive API testing
- Request/response examples
- Schema documentation
- Try-it-out functionality

### API Endpoints

### Exchange Rates

#### Create System Rate
```http
POST /exchange-rates/system
Content-Type: application/json

{
  "date": "2025-08-01",
  "baseCurrency": "USD",
  "quoteCurrency": "EUR",
  "rate": 0.9100,
  "source": "system"
}
```

#### Create Rate Override
```http
POST /exchange-rates/override
Content-Type: application/json

{
  "date": "2025-08-20",
  "baseCurrency": "USD",
  "quoteCurrency": "EUR",
  "rate": 0.9200,
  "overriddenById": 1,
  "reason": "Bank confirmation"
}
```

#### Get Effective Rate
```http
GET /exchange-rates/effective?date=2025-08-20&baseCurrency=USD&quoteCurrency=EUR&preferredVersion=1
```

### Receipts

#### Create Receipt
```http
POST /receipts
Content-Type: application/json

{
  "receiptId": "R1",
  "date": "2025-08-01",
  "currency": "EUR",
  "amount": 1000.00
}
```

#### Get Receipt
```http
GET /receipts/R1
```

### Payments

#### Create Payment
```http
POST /payments
Content-Type: application/json

{
  "paymentId": "P1",
  "receiptId": "R1",
  "date": "2025-08-20",
  "currency": "EUR",
  "amount": 1000.00,
  "preferredVersion": 1
}
```

#### Get Payment
```http
GET /payments/P1
```

### Reports

#### FX Gain/Loss Report
```http
GET /reports/fx
```

#### Receipt Report
```http
GET /reports/receipts
```

#### Payment Report
```http
GET /reports/payments
```

## Business Logic Examples

### Example 1: Receipt Creation

When creating a receipt, the system:
1. Locks the exchange rate at creation time
2. Calculates USD equivalent amount
3. Stores the exchange rate context

```javascript
// Receipt R1: EUR 1,000 @ 0.9100 USD/EUR
{
  "receiptId": "R1",
  "date": "2025-08-01",
  "currency": "EUR",
  "amount": 1000.00,
  "exrAtReceipt": {
    "date": "2025-08-01",
    "baseCurrency": "USD",
    "quoteCurrency": "EUR",
    "rate": 0.9100,
    "source": "system"
  },
  "amountBaseUsd": 1098.90  // 1000 / 0.9100
}
```

### Example 2: Payment with Override

When processing a payment with an override:
1. Uses the override rate instead of system rate
2. Calculates realized FX gain/loss
3. Tracks the override version

```javascript
// Payment P1: EUR 1,000 @ 0.9200 USD/EUR (override)
{
  "paymentId": "P1",
  "receiptId": "R1",
  "date": "2025-08-20",
  "currency": "EUR",
  "amount": 1000.00,
  "exrUsed": {
    "date": "2025-08-20",
    "baseCurrency": "USD",
    "quoteCurrency": "EUR",
    "rate": 0.9200,
    "source": "manual_override",
    "version": 1
  },
  "amountBaseUsd": 1086.96,  // 1000 / 0.9200
  "fxRealizedUsd": -11.94    // 1086.96 - 1098.90
}
```

### Example 3: FX Report

The system generates comprehensive FX reports:

```javascript
{
  "rows": [
    {
      "receiptId": "R1",
      "currency": "EUR",
      "receiptAmountForeign": 1000,
      "receiptAmountUsd": 1098.9,
      "paidForeignTotal": 1000,
      "paidUsdTotal": 1086.96,
      "fxRealizedTotal": -11.94
    }
  ],
  "totals": {
    "receiptUsd": 1098.9,
    "paidUsd": 1086.96,
    "fxTotal": -11.94
  }
}
```

## Exchange Rate Logic

### Rate Format
- **Base Currency**: USD (always)
- **Quote Currency**: Foreign currency (EUR, CAD, etc.)
- **Rate**: QUOTE per 1 USD
- **Example**: USD→CAD rate 1.38739 means 1 USD = 1.38739 CAD

### Conversion Formulas
- **To USD**: `USD = foreign_amount / rate`
- **From USD**: `quote_amount = usd_amount * rate`

### FX Gain/Loss Calculation
- **Realized FX**: `settledUSD - carryingUSD_portion`
- **Carrying USD**: `paid_foreign / receipt_rate`
- **Settled USD**: `paid_foreign / payment_rate`

## Seeding Data

Run the seed script to populate initial data:

```bash
# Create admin user first
npm run seed:admin

# Seed exchange rates
npm run seed:rates
```

## Development

### Testing the API

You can test the API endpoints using the provided test script:

```bash
# Test all endpoints
npm run swagger-test
```

This script will test all major endpoints and provide feedback on their functionality.

### Running Tests
```bash
npm run test
npm run test:watch
npm run test:cov
```

### Code Formatting
```bash
npm run format
npm run lint
```

## Production Deployment

1. Set environment variables for production
2. Build the application: `npm run build`
3. Start with PM2 or similar process manager
4. Configure reverse proxy (nginx) if needed

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the ISC License. 