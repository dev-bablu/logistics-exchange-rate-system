# Unified Payment Endpoint - Custom Rate Flexibility

## Overview

The payment system now provides a **single unified endpoint** that handles all custom rate scenarios, including comprehensive FX loss handling, simplifying API integration while maintaining maximum flexibility for exchange rate selection.

## Single Endpoint: `POST /payments`

All payment creation scenarios are handled through one endpoint with flexible parameters.

## Rate Selection Priority

The system follows this priority order when determining which rate to use:

1. **Custom Rate** (highest priority) - if `customRate` is provided
2. **Preferred Version** - if `preferredVersion` is specified and exists
3. **Latest Override Rate** - if any exists
4. **Latest System Rate** (fallback)

## FX Loss Handling

When using custom rates, FX losses can occur. The system provides four handling strategies:

### 1. ALLOW_LOSS (Default)
Always proceed with the custom rate, regardless of FX loss.

### 2. PREVENT_LOSS
Reject the payment if FX loss exceeds the specified maximum.

### 3. WARN_LOSS
Proceed with the payment but include a warning if FX loss exceeds the threshold.

### 4. AUTO_ADJUST
Automatically adjust the custom rate to minimize FX loss.

## API Usage Examples

### 1. Standard Payment (System Rate)

**Request**:
```bash
curl -X POST 'http://localhost:3000/payments' \
  -H 'Content-Type: application/json' \
  -d '{
    "paymentId": "PAY-2024-001",
    "receiptId": "REC-2024-001",
    "date": "2024-01-15",
    "currency": "EUR",
    "amount": 1000
  }'
```

**Use Case**: Standard payments using the latest system rate.

### 2. Payment with Preferred Version

**Request**:
```bash
curl -X POST 'http://localhost:3000/payments' \
  -H 'Content-Type: application/json' \
  -d '{
    "paymentId": "PAY-2024-002",
    "receiptId": "REC-2024-001",
    "date": "2024-01-15",
    "currency": "EUR",
    "amount": 1000,
    "preferredVersion": 2
  }'
```

**Use Case**: Use a specific version of an existing exchange rate.

### 3. Payment with Custom Rate (Allow Loss)

**Request**:
```bash
curl -X POST 'http://localhost:3000/payments' \
  -H 'Content-Type: application/json' \
  -d '{
    "paymentId": "PAY-2024-003",
    "receiptId": "REC-2024-001",
    "date": "2024-01-15",
    "currency": "EUR",
    "amount": 1000,
    "customRate": 0.87,
    "customRateSource": "SPECIAL_CLIENT",
    "fxLossHandling": "ALLOW_LOSS"
  }'
```

**Use Case**: High-value clients or strategic relationships.

### 4. Payment with Custom Rate (Prevent Loss)

**Request**:
```bash
curl -X POST 'http://localhost:3000/payments' \
  -H 'Content-Type: application/json' \
  -d '{
    "paymentId": "PAY-2024-004",
    "receiptId": "REC-2024-001",
    "date": "2024-01-15",
    "currency": "EUR",
    "amount": 1000,
    "customRate": 0.87,
    "customRateSource": "SPECIAL_CLIENT",
    "fxLossHandling": "PREVENT_LOSS",
    "maxFxLoss": 10.00
  }'
```

**Use Case**: Risk-averse scenarios or compliance requirements.

### 5. Payment with Custom Rate (Warn Loss)

**Request**:
```bash
curl -X POST 'http://localhost:3000/payments' \
  -H 'Content-Type: application/json' \
  -d '{
    "paymentId": "PAY-2024-005",
    "receiptId": "REC-2024-001",
    "date": "2024-01-15",
    "currency": "EUR",
    "amount": 1000,
    "customRate": 0.87,
    "customRateSource": "SPECIAL_CLIENT",
    "fxLossHandling": "WARN_LOSS",
    "maxFxLoss": 10.00
  }'
```

**Use Case**: Standard business operations with monitoring.

### 6. Payment with Custom Rate (Auto Adjust)

**Request**:
```bash
curl -X POST 'http://localhost:3000/payments' \
  -H 'Content-Type: application/json' \
  -d '{
    "paymentId": "PAY-2024-006",
    "receiptId": "REC-2024-001",
    "date": "2024-01-15",
    "currency": "EUR",
    "amount": 1000,
    "customRate": 0.87,
    "customRateSource": "SPECIAL_CLIENT",
    "fxLossHandling": "AUTO_ADJUST",
    "autoAdjustRate": true
  }'
```

**Use Case**: Automated systems or margin optimization.

## Request Body Schema

```typescript
{
  paymentId: string;           // Required: Unique payment identifier
  receiptId: string;          // Required: Reference to receipt
  date: string;               // Required: Payment date (YYYY-MM-DD)
  currency: string;           // Required: Payment currency (EUR, GBP, etc.)
  amount: number;             // Required: Payment amount
  
  // Optional: Custom rate override (highest priority)
  customRate?: number;        // Custom exchange rate value
  customRateSource?: string;  // Source for custom rate (required if customRate provided)
  
  // Optional: Preferred version (if customRate not provided)
  preferredVersion?: number;  // Specific version of existing rate
  
  // Optional: FX Loss Handling
  fxLossHandling?: 'ALLOW_LOSS' | 'PREVENT_LOSS' | 'WARN_LOSS' | 'AUTO_ADJUST';
  maxFxLoss?: number;         // Maximum allowed FX loss (for PREVENT_LOSS/WARN_LOSS)
  autoAdjustRate?: boolean;   // Auto-adjust rate to minimize loss (for AUTO_ADJUST)
}
```

## Response Format

All requests return the same consistent response format:

```json
{
  "paymentId": "PAY-2024-001",
  "receiptId": "REC-2024-001",
  "date": "2024-01-15",
  "currency": "EUR",
  "amount": 1000,
  "exrUsed": {
    "date": "2024-01-15",
    "baseCurrency": "USD",
    "quoteCurrency": "EUR",
    "rate": 0.87,
    "source": "SPECIAL_CLIENT",
    "version": null
  },
  "amountBaseUsd": 1149.43,
  "fxRealizedUsd": -27.05,
  "fxLossInfo": {
    "handling": "WARN_LOSS",
    "maxAllowed": 10.00,
    "actualLoss": 27.05,
    "warning": "FX loss of $27.05 exceeds recommended threshold of $10.00"
  }
}
```

## Business Scenarios

### Scenario 1: High-Value Client (Allow Loss)
```bash
curl -X POST 'http://localhost:3000/payments' \
  -H 'Content-Type: application/json' \
  -d '{
    "paymentId": "PAY-2024-001",
    "receiptId": "REC-2024-001",
    "date": "2024-01-15",
    "currency": "EUR",
    "amount": 10000,
    "customRate": 0.87,
    "customRateSource": "VIP_CLIENT",
    "fxLossHandling": "ALLOW_LOSS"
  }'
```

### Scenario 2: Compliance Scenario (Prevent Loss)
```bash
curl -X POST 'http://localhost:3000/payments' \
  -H 'Content-Type: application/json' \
  -d '{
    "paymentId": "PAY-2024-002",
    "receiptId": "REC-2024-001",
    "date": "2024-01-15",
    "currency": "EUR",
    "amount": 1000,
    "customRate": 0.87,
    "customRateSource": "REGULAR_CLIENT",
    "fxLossHandling": "PREVENT_LOSS",
    "maxFxLoss": 15.00
  }'
```

### Scenario 3: Automated Optimization (Auto Adjust)
```bash
curl -X POST 'http://localhost:3000/payments' \
  -H 'Content-Type: application/json' \
  -d '{
    "paymentId": "PAY-2024-003",
    "receiptId": "REC-2024-001",
    "date": "2024-01-15",
    "currency": "EUR",
    "amount": 1000,
    "customRate": 0.87,
    "customRateSource": "AUTO_SYSTEM",
    "fxLossHandling": "AUTO_ADJUST",
    "autoAdjustRate": true
  }'
```

## Validation Rules

- **Required Fields**: `paymentId`, `receiptId`, `date`, `currency`, `amount`
- **Custom Rate**: If `customRate` is provided, `customRateSource` is required
- **Mutual Exclusivity**: `customRate` and `preferredVersion` cannot be used together
- **FX Loss Handling**: `maxFxLoss` is required for `PREVENT_LOSS` and `WARN_LOSS`
- **Currency Format**: 3-letter ISO currency codes (EUR, GBP, USD, etc.)
- **Date Format**: YYYY-MM-DD format

## FX Realized Calculation

The system automatically calculates FX realized gain/loss based on:
- **Receipt Rate**: The rate used when the receipt was created
- **Payment Rate**: The rate used for the payment (custom or system)

**Formula**: `(receipt_rate - payment_rate) * payment_amount`

## Testing

Use the provided test scripts to verify all scenarios:

```bash
# Test unified endpoint functionality
node scripts/test-unified-payment-endpoint.js

# Test FX loss handling scenarios
node scripts/test-fx-loss-handling.js
```

## API Integration Benefits

### ✅ **Simplified Integration**
- Single endpoint for all payment scenarios
- Consistent request/response format
- No need to choose between different endpoints

### ✅ **Flexible Rate Selection**
- Custom rates override all other options
- Preferred versions for historical consistency
- System rate fallback for standard cases

### ✅ **Comprehensive FX Loss Handling**
- Four different handling strategies
- Automatic rate adjustment capabilities
- Clear warnings and error messages

### ✅ **Backward Compatibility**
- Existing integrations continue to work
- No breaking changes to current API usage

### ✅ **Comprehensive Coverage**
- All business scenarios supported
- Multiple currency support
- Proper FX calculations

## Error Handling

The system provides clear error messages for:
- Missing required fields
- Invalid rate values
- Non-existent preferred versions
- Invalid currency pairs
- Receipt not found
- FX loss exceeding maximum allowed
- Validation rule violations

## Database Storage

All payment records store:
- `exr_rate`: The actual rate used
- `exr_source`: The source of the rate
- `exr_version`: Version number (null for custom rates)
- `amount_base_usd`: Calculated USD amount
- `fx_realized_usd`: Calculated FX gain/loss

## Security Considerations

- Custom rates should be validated against business rules
- Audit trail is maintained through the payment record
- Source tracking helps identify rate origins
- Version control prevents rate manipulation
- FX loss handling provides risk management

## API Documentation

Full API documentation is available at:
- Swagger UI: `http://localhost:3000/api`
- OpenAPI Spec: `http://localhost:3000/api-json`

## Additional Resources

- **FX Loss Handling Guide**: `FX_LOSS_HANDLING_GUIDE.md`
- **Quick Reference**: `UNIFIED_PAYMENT_API_REFERENCE.md` 