# Unified Payment API - Quick Reference

## Single Endpoint: `POST /payments`

All payment creation scenarios handled through one endpoint with flexible parameters.

## Request Examples

### 1. Standard Payment (System Rate)
```json
{
  "paymentId": "PAY-2024-001",
  "receiptId": "REC-2024-001",
  "date": "2024-01-15",
  "currency": "EUR",
  "amount": 1000
}
```

### 2. Payment with Preferred Version
```json
{
  "paymentId": "PAY-2024-002",
  "receiptId": "REC-2024-001",
  "date": "2024-01-15",
  "currency": "EUR",
  "amount": 1000,
  "preferredVersion": 2
}
```

### 3. Payment with Custom Rate
```json
{
  "paymentId": "PAY-2024-003",
  "receiptId": "REC-2024-001",
  "date": "2024-01-15",
  "currency": "EUR",
  "amount": 1000,
  "customRate": 0.87,
  "customRateSource": "SPECIAL_CLIENT"
}
```

### 4. Payment with Custom Rate (Default Source)
```json
{
  "paymentId": "PAY-2024-004",
  "receiptId": "REC-2024-001",
  "date": "2024-01-15",
  "currency": "EUR",
  "amount": 1000,
  "customRate": 0.88
}
```

## Rate Selection Priority

1. **Custom Rate** (if `customRate` provided)
2. **Preferred Version** (if `preferredVersion` specified)
3. **Latest Override Rate** (if exists)
4. **Latest System Rate** (fallback)

## Response Format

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
  "fxRealizedUsd": -3.57
}
```

## Field Reference

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `paymentId` | string | ✅ | Unique payment identifier |
| `receiptId` | string | ✅ | Reference to receipt |
| `date` | string | ✅ | Payment date (YYYY-MM-DD) |
| `currency` | string | ✅ | Payment currency (EUR, GBP, etc.) |
| `amount` | number | ✅ | Payment amount |
| `customRate` | number | ❌ | Custom exchange rate (highest priority) |
| `customRateSource` | string | ❌ | Source for custom rate (required if customRate) |
| `preferredVersion` | number | ❌ | Specific version of existing rate |

## Validation Rules

- `customRate` and `preferredVersion` cannot be used together
- If `customRate` is provided, `customRateSource` is required
- Currency must be 3-letter ISO code
- Date must be YYYY-MM-DD format

## Testing

```bash
node scripts/test-unified-payment-endpoint.js
```

## API Documentation

- Swagger UI: `http://localhost:3000/api`
- OpenAPI Spec: `http://localhost:3000/api-json` 