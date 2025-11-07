# PARTIAL_PAYMENT Feature - Detailed Explanation

## Overview

The PARTIAL_PAYMENT feature addresses the real-world scenario where client rates are non-negotiable but FX losses need to be managed. Instead of adjusting the rate (which clients may not accept), this feature adjusts the payment amount while keeping the client's preferred rate unchanged.

## The Problem

### **Your Original Scenario**
- **Receipt Rate**: 0.85 (ECB)
- **Custom Rate**: 0.87 (Client's non-negotiable rate)
- **Amount**: €1,000
- **FX Loss**: $27.05

### **Business Challenge**
- Client insists on paying at 0.87 rate
- System needs to limit FX loss to acceptable levels
- Rate adjustment is not an option
- Solution: Adjust payment amount instead

## How PARTIAL_PAYMENT Works

### **Step-by-Step Process**

1. **Calculate Potential FX Loss**
   - Determine what the FX loss would be with full amount
   - Compare against maximum allowed loss

2. **Calculate Maximum Payable Amount**
   - Use mathematical formula to find amount within loss limit
   - Respect minimum payment percentage

3. **Apply Partial Payment**
   - Use adjusted amount for payment
   - Keep client's custom rate unchanged

4. **Provide Detailed Feedback**
   - Show original vs. adjusted amount
   - Explain the adjustment reason

### **Mathematical Formula**

The maximum payable amount is calculated using:

```
max_amount = max_fx_loss / (1/receipt_rate - 1/custom_rate)
```

Where:
- `max_fx_loss`: Maximum allowed FX loss in USD
- `receipt_rate`: Original receipt rate
- `custom_rate`: Client's non-negotiable rate

### **Example Calculation**

**Input**:
- Receipt Rate: 0.85
- Custom Rate: 0.87
- Max FX Loss: $10.00
- Original Amount: €1,000

**Calculation**:
```
rate_difference = (1/0.85) - (1/0.87) = 1.176 - 1.149 = 0.027
max_amount = $10.00 / 0.027 = €370.37
```

**Result**: Can pay €370.37 at 0.87 rate within $10 loss limit

## API Usage Examples

### **Basic PARTIAL_PAYMENT**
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
    "customRateSource": "CLIENT_RATE",
    "fxLossHandling": "PARTIAL_PAYMENT",
    "maxFxLoss": 10.00
  }'
```

### **PARTIAL_PAYMENT with Minimum Percentage**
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
    "customRateSource": "CLIENT_RATE",
    "fxLossHandling": "PARTIAL_PAYMENT",
    "maxFxLoss": 10.00,
    "minPaymentPercentage": 0.8
  }'
```

## Response Format

### **Successful PARTIAL_PAYMENT Response**
```json
{
  "paymentId": "PAY-2024-001",
  "receiptId": "REC-2024-001",
  "date": "2024-01-15",
  "currency": "EUR",
  "amount": 370.37,
  "exrUsed": {
    "date": "2024-01-15",
    "baseCurrency": "USD",
    "quoteCurrency": "EUR",
    "rate": 0.87,
    "source": "CLIENT_RATE",
    "version": null
  },
  "amountBaseUsd": 425.71,
  "fxRealizedUsd": -10.00,
  "fxLossInfo": {
    "handling": "PARTIAL_PAYMENT",
    "maxAllowed": 10.00,
    "actualLoss": 10.00,
    "adjustedAmount": 370.37,
    "actualFxLoss": 10.00,
    "paymentPercentage": 0.37,
    "warning": "Payment amount adjusted from €1000 to €370.37 (37.0%) to limit FX loss to $10.00. Custom rate 0.87 maintained."
  }
}
```

## Business Scenarios

### **Scenario 1: High-Value Client with Strict Rate**
**Situation**: Client insists on 0.87 rate for €1,000 payment
**Business Rule**: Maximum $10 FX loss allowed
**Result**: Pay €370.37 at 0.87 rate, maintain relationship

### **Scenario 2: Large Payment with Rate Constraint**
**Situation**: €10,000 payment at client's 0.87 rate
**Business Rule**: Maximum $100 FX loss allowed
**Result**: Pay €3,703.70 at 0.87 rate, partial payment accepted

### **Scenario 3: Minimum Payment Requirement**
**Situation**: €1,000 payment at 0.87 rate
**Business Rule**: Maximum $5 loss, minimum 80% payment
**Result**: Pay €800 at 0.87 rate (respects both limits)

## Business Logic Rules

### **1. Rate Preservation**
- Client's custom rate is never changed
- Rate remains exactly as requested

### **2. Loss Limitation**
- FX loss is capped at specified maximum
- Mathematical calculation ensures compliance

### **3. Minimum Payment Protection**
- Payment cannot go below minimum percentage
- Default minimum: 50% of original amount

### **4. Smart Calculation**
- Works with any payment amount
- Handles different currency pairs
- Precise to 2 decimal places

### **5. Transparent Communication**
- Clear explanation of adjustments
- Shows original vs. adjusted amounts
- Includes payment percentage

## Use Cases

### **1. Client Relationship Management**
- Accept client's rate requirements
- Limit financial exposure
- Maintain business relationships

### **2. Risk Management**
- Cap FX losses at acceptable levels
- Prevent large financial impacts
- Maintain predictable outcomes

### **3. Flexible Payment Acceptance**
- Accept partial payments when needed
- Balance client needs with business rules
- Provide payment flexibility

### **4. Compliance Scenarios**
- Meet regulatory loss limits
- Maintain audit trails
- Ensure business rule compliance

## Comparison with Other Strategies

| Strategy | Rate Adjustment | Amount Adjustment | Client Satisfaction | Risk Management |
|----------|----------------|-------------------|-------------------|-----------------|
| **ALLOW_LOSS** | None | None | High | Low |
| **PREVENT_LOSS** | None | None | High | High |
| **WARN_LOSS** | None | None | High | Medium |
| **AUTO_ADJUST** | Yes | None | Medium | High |
| **PARTIAL_PAYMENT** | None | Yes | High | High |

## Testing

Use the provided test script to verify PARTIAL_PAYMENT functionality:

```bash
node scripts/test-partial-payment.js
```

## Best Practices

### **1. Set Appropriate Loss Limits**
- Base on business risk tolerance
- Consider client relationship value
- Align with financial objectives

### **2. Define Minimum Payment Percentages**
- Balance flexibility with business needs
- Consider operational costs
- Set realistic minimums

### **3. Communicate Clearly**
- Explain partial payment policies to clients
- Provide clear feedback on adjustments
- Maintain transparency

### **4. Monitor and Review**
- Track partial payment frequency
- Analyze client acceptance rates
- Adjust limits based on results

## Mathematical Examples

### **Example 1: Your Original Scenario**
```
Receipt Rate: 0.85
Custom Rate: 0.87
Max Loss: $10.00
Original Amount: €1,000

Rate Difference: (1/0.85) - (1/0.87) = 0.027
Max Amount: $10.00 / 0.027 = €370.37
Payment Percentage: 37.0%
```

### **Example 2: Different Amount**
```
Receipt Rate: 0.85
Custom Rate: 0.87
Max Loss: $50.00
Original Amount: €5,000

Rate Difference: (1/0.85) - (1/0.87) = 0.027
Max Amount: $50.00 / 0.027 = €1,851.85
Payment Percentage: 37.0%
```

### **Example 3: Better Client Rate**
```
Receipt Rate: 0.85
Custom Rate: 0.83 (better than receipt)
Max Loss: $10.00
Original Amount: €1,000

Result: Full payment (no adjustment needed)
Reason: Rate is beneficial, no loss to limit
```

## Error Handling

The system provides clear error messages for:
- Invalid loss limits
- Missing required parameters
- Calculation errors
- Minimum payment violations

## Integration Considerations

- **Frontend**: Display partial payment information clearly
- **Backend**: Log all partial payment decisions
- **Reporting**: Include partial payment metrics
- **Alerts**: Notify when partial payments occur frequently 