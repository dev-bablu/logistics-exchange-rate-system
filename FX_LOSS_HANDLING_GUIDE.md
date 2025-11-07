# FX Loss Handling Guide - Custom Payment Scenarios

## Overview

When using custom rates in payments, FX losses can occur when the payment rate is worse than the original receipt rate. This guide explains how to handle these scenarios using different business logic options.

## The FX Loss Problem

### Scenario Analysis
**Receipt (Original Transaction):**
- Amount: €1,000
- Rate: 0.85 (ECB)
- USD Value: $1,176.47

**Payment (Custom Rate):**
- Amount: €1,000  
- Rate: 0.87 (SPECIAL_CLIENT)
- USD Value: $1,149.43

**FX Loss:** $1,176.47 - $1,149.43 = **-$27.05**

## FX Loss Handling Options

### 1. ALLOW_LOSS (Default)
**Behavior:** Always proceed with the custom rate, regardless of FX loss.

**Use Case:** High-value clients, strategic relationships, or when the business benefit outweighs the FX loss.

**Example:**
```bash
curl -X POST 'http://localhost:3000/payments' \
  -H 'Content-Type: application/json' \
  -d '{
    "paymentId": "PAY-2024-001",
    "receiptId": "REC-2024-001",
    "date": "2024-01-15",
    "currency": "EUR",
    "amount": 1000,
    "customRate": 0.87,
    "customRateSource": "SPECIAL_CLIENT",
    "fxLossHandling": "ALLOW_LOSS"
  }'
```

**Response:**
```json
{
  "paymentId": "PAY-2024-001",
  "fxRealizedUsd": -27.05,
  "fxLossInfo": {
    "handling": "ALLOW_LOSS",
    "actualLoss": 27.05
  }
}
```

### 2. PREVENT_LOSS
**Behavior:** Reject the payment if FX loss exceeds the specified maximum.

**Use Case:** Risk-averse scenarios, compliance requirements, or when losses must be capped.

**Example:**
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
    "customRateSource": "SPECIAL_CLIENT",
    "fxLossHandling": "PREVENT_LOSS",
    "maxFxLoss": 10.00
  }'
```

**Response (Rejected):**
```json
{
  "message": "FX loss of $27.05 exceeds maximum allowed loss of $10.00"
}
```

### 3. WARN_LOSS
**Behavior:** Proceed with the payment but include a warning if FX loss exceeds the threshold.

**Use Case:** Standard business operations where monitoring is important but payments should proceed.

**Example:**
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
    "fxLossHandling": "WARN_LOSS",
    "maxFxLoss": 10.00
  }'
```

**Response:**
```json
{
  "paymentId": "PAY-2024-003",
  "fxRealizedUsd": -27.05,
  "fxLossInfo": {
    "handling": "WARN_LOSS",
    "maxAllowed": 10.00,
    "actualLoss": 27.05,
    "warning": "FX loss of $27.05 exceeds recommended threshold of $10.00"
  }
}
```

### 4. AUTO_ADJUST
**Behavior:** Automatically adjust the custom rate to minimize FX loss.

**Use Case:** Automated systems, margin optimization, or when you want to offer the best possible rate while maintaining business relationships.

**Example:**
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
    "fxLossHandling": "AUTO_ADJUST",
    "autoAdjustRate": true
  }'
```

**Response:**
```json
{
  "paymentId": "PAY-2024-004",
  "exrUsed": {
    "rate": 0.85,
    "source": "SPECIAL_CLIENT_ADJUSTED"
  },
  "fxRealizedUsd": 0.00,
  "fxLossInfo": {
    "handling": "AUTO_ADJUST",
    "actualLoss": 0.00,
    "adjustedRate": 0.85,
    "warning": "Rate adjusted from 0.87 to 0.850000 to minimize FX loss"
  }
}
```

## Business Decision Framework

### When to Use Each Option

| Scenario | Recommended Option | Rationale |
|----------|-------------------|-----------|
| **Strategic Clients** | `ALLOW_LOSS` | Relationship value > FX loss |
| **Compliance Required** | `PREVENT_LOSS` | Must cap losses by policy |
| **Standard Operations** | `WARN_LOSS` | Monitor but don't block |
| **Automated Systems** | `AUTO_ADJUST` | Optimize automatically |
| **High-Value Deals** | `ALLOW_LOSS` | Deal value justifies loss |
| **Risk Management** | `PREVENT_LOSS` | Protect against large losses |

### Threshold Guidelines

| Business Type | Recommended Max Loss | Handling Strategy |
|---------------|---------------------|-------------------|
| **Conservative** | $5-10 | `PREVENT_LOSS` |
| **Standard** | $10-25 | `WARN_LOSS` |
| **Aggressive** | $25+ | `ALLOW_LOSS` |
| **Automated** | Variable | `AUTO_ADJUST` |

## Implementation Examples

### Example 1: High-Value Client
```json
{
  "paymentId": "PAY-2024-001",
  "receiptId": "REC-2024-001",
  "date": "2024-01-15",
  "currency": "EUR",
  "amount": 10000,
  "customRate": 0.87,
  "customRateSource": "VIP_CLIENT",
  "fxLossHandling": "ALLOW_LOSS"
}
```

### Example 2: Compliance Scenario
```json
{
  "paymentId": "PAY-2024-002",
  "receiptId": "REC-2024-001",
  "date": "2024-01-15",
  "currency": "EUR",
  "amount": 1000,
  "customRate": 0.87,
  "customRateSource": "REGULAR_CLIENT",
  "fxLossHandling": "PREVENT_LOSS",
  "maxFxLoss": 15.00
}
```

### Example 3: Automated Optimization
```json
{
  "paymentId": "PAY-2024-003",
  "receiptId": "REC-2024-001",
  "date": "2024-01-15",
  "currency": "EUR",
  "amount": 1000,
  "customRate": 0.87,
  "customRateSource": "AUTO_SYSTEM",
  "fxLossHandling": "AUTO_ADJUST",
  "autoAdjustRate": true
}
```

## Monitoring and Reporting

### Response Fields to Monitor
- `fxRealizedUsd`: Actual FX gain/loss
- `fxLossInfo.handling`: Which strategy was used
- `fxLossInfo.warning`: Any warnings generated
- `fxLossInfo.adjustedRate`: If rate was automatically adjusted

### Business Intelligence
Track these metrics:
- Total FX losses by handling strategy
- Frequency of rate adjustments
- Client-specific loss patterns
- Threshold effectiveness

## Testing

Use the provided test script to verify all scenarios:

```bash
node scripts/test-fx-loss-handling.js
```

## Best Practices

1. **Set Appropriate Thresholds**: Base maxFxLoss on business risk tolerance
2. **Monitor Warnings**: Track WARN_LOSS scenarios for pattern analysis
3. **Review AUTO_ADJUST**: Ensure adjusted rates align with business goals
4. **Client Segmentation**: Use different strategies for different client types
5. **Regular Review**: Periodically assess threshold effectiveness

## Error Handling

The system provides clear error messages for:
- FX loss exceeding maximum allowed
- Invalid handling strategy
- Missing required parameters
- Rate adjustment failures

## Integration Considerations

- **Frontend**: Display warnings to users when WARN_LOSS is triggered
- **Backend**: Log all FX loss scenarios for audit purposes
- **Reporting**: Include FX loss metrics in business reports
- **Alerts**: Set up notifications for high-loss scenarios 