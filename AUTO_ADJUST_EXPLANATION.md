# AUTO_ADJUST Feature - Detailed Explanation

## Overview

The AUTO_ADJUST feature automatically calculates and applies the optimal exchange rate to minimize FX loss while still providing a custom rate to clients. It's designed to balance client relationships with financial risk management.

## How AUTO_ADJUST Works

### **Step-by-Step Process**

1. **Calculate Potential FX Loss**
   - Compare the requested custom rate with the original receipt rate
   - Calculate what the FX loss would be if the custom rate is used

2. **Determine Optimal Rate**
   - Based on the selected strategy, calculate the optimal rate
   - Ensure the adjusted rate is never worse than the requested rate

3. **Apply the Optimal Rate**
   - Use the calculated optimal rate for the payment
   - Update the source to indicate the rate was adjusted

4. **Provide Detailed Feedback**
   - Include information about the adjustment in the response
   - Show the original vs. adjusted rate

### **Mathematical Formula**

The optimal rate is calculated using this formula:

```
optimal_rate = receipt_rate - (target_fx_loss / payment_amount)
```

Where:
- `receipt_rate`: The original rate used when the receipt was created
- `target_fx_loss`: The desired FX loss (0 for break-even, negative for gain)
- `payment_amount`: The payment amount in foreign currency

## AUTO_ADJUST Strategies

### **1. MINIMIZE_LOSS**
**Goal**: Minimize FX loss by using the receipt rate

**Calculation**: `optimal_rate = receipt_rate`

**Example**:
- Receipt Rate: 0.85
- Custom Rate: 0.87
- Adjusted Rate: 0.85
- Result: No FX loss, no gain

**Use Case**: When you want to offer a custom rate but minimize financial impact

### **2. BREAK_EVEN (Default)**
**Goal**: Achieve zero FX impact

**Calculation**: `optimal_rate = receipt_rate - (0 / payment_amount) = receipt_rate`

**Example**:
- Receipt Rate: 0.85
- Custom Rate: 0.87
- Adjusted Rate: 0.85
- Result: Zero FX impact

**Use Case**: Standard business operations where you want to maintain financial neutrality

### **3. MAXIMIZE_GAIN**
**Goal**: Achieve a small FX gain

**Calculation**: `optimal_rate = receipt_rate - (small_gain / payment_amount)`

**Example**:
- Receipt Rate: 0.85
- Custom Rate: 0.87
- Small Gain: $1 per €1000
- Adjusted Rate: 0.849 (slightly better than receipt rate)
- Result: Small FX gain

**Use Case**: When you want to offer competitive rates while maintaining profitability

## Real-World Examples

### **Example 1: Your Original Scenario**

**Input**:
- Receipt Rate: 0.85 (ECB)
- Custom Rate: 0.87 (SPECIAL_CLIENT)
- Amount: €1,000

**Calculations**:
- Receipt USD Value: €1,000 ÷ 0.85 = $1,176.47
- Custom USD Value: €1,000 ÷ 0.87 = $1,149.43
- FX Loss: $1,176.47 - $1,149.43 = $27.05

**AUTO_ADJUST Results**:

| Strategy | Adjusted Rate | FX Impact | Explanation |
|----------|---------------|-----------|-------------|
| MINIMIZE_LOSS | 0.85 | $0.00 | Uses receipt rate, no loss |
| BREAK_EVEN | 0.85 | $0.00 | Same as MINIMIZE_LOSS |
| MAXIMIZE_GAIN | 0.849 | +$1.18 | Slightly better than receipt rate |

### **Example 2: Better Custom Rate**

**Input**:
- Receipt Rate: 0.85
- Custom Rate: 0.83 (better than receipt)
- Amount: €1,000

**AUTO_ADJUST Results**:
- All strategies: Keep 0.83 (never adjust to worse rates)
- FX Gain: $28.24

### **Example 3: Different Amount**

**Input**:
- Receipt Rate: 0.85
- Custom Rate: 0.87
- Amount: €5,000

**Calculations**:
- Receipt USD Value: €5,000 ÷ 0.85 = $5,882.35
- Custom USD Value: €5,000 ÷ 0.87 = $5,747.13
- FX Loss: $135.22

**AUTO_ADJUST Results**:
- All strategies: Adjust to 0.85
- FX Impact: $0.00

## API Usage Examples

### **Basic AUTO_ADJUST**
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
    "fxLossHandling": "AUTO_ADJUST",
    "autoAdjustRate": true
  }'
```

### **AUTO_ADJUST with Specific Strategy**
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
    "fxLossHandling": "AUTO_ADJUST",
    "autoAdjustRate": true,
    "autoAdjustStrategy": "MAXIMIZE_GAIN"
  }'
```

## Response Format

### **Successful AUTO_ADJUST Response**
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
    "rate": 0.85,
    "source": "SPECIAL_CLIENT_ADJUSTED",
    "version": null
  },
  "amountBaseUsd": 1176.47,
  "fxRealizedUsd": 0.00,
  "fxLossInfo": {
    "handling": "AUTO_ADJUST",
    "actualLoss": 0.00,
    "adjustedRate": 0.85,
    "strategy": "BREAK_EVEN",
    "warning": "Rate adjusted from 0.87 to 0.850000 to achieve break-even (no FX loss)"
  }
}
```

## Business Logic Rules

### **1. Never Adjust to Worse Rates**
- If the requested custom rate is better than the receipt rate, keep it
- Only adjust rates that would cause FX loss

### **2. Strategy Priority**
- MINIMIZE_LOSS: Use receipt rate (safest option)
- BREAK_EVEN: Use receipt rate (default)
- MAXIMIZE_GAIN: Use slightly better than receipt rate

### **3. Dynamic Calculation**
- Works with any payment amount
- Calculations are precise to 6 decimal places
- Handles different currency pairs

### **4. Transparent Feedback**
- Always shows original vs. adjusted rate
- Explains why the adjustment was made
- Includes strategy used

## Use Cases

### **1. Client Relationship Management**
- Offer custom rates to important clients
- Automatically minimize financial impact
- Maintain client satisfaction while protecting margins

### **2. Automated Systems**
- Set up rules for automatic rate adjustments
- Reduce manual intervention
- Ensure consistent financial outcomes

### **3. Risk Management**
- Prevent large FX losses
- Maintain predictable financial results
- Balance client needs with business requirements

### **4. Competitive Pricing**
- Offer competitive rates to win business
- Automatically adjust to maintain profitability
- Stay competitive without sacrificing margins

## Testing

Use the provided test script to verify AUTO_ADJUST functionality:

```bash
node scripts/test-auto-adjust-strategies.js
```

## Best Practices

1. **Choose Appropriate Strategy**
   - Use MINIMIZE_LOSS for conservative approach
   - Use BREAK_EVEN for standard operations
   - Use MAXIMIZE_GAIN for competitive scenarios

2. **Monitor Adjustments**
   - Track how often rates are adjusted
   - Analyze which strategies work best
   - Review client satisfaction with adjusted rates

3. **Set Clear Expectations**
   - Inform clients about rate adjustment policies
   - Explain the benefits of AUTO_ADJUST
   - Be transparent about rate changes

4. **Regular Review**
   - Assess strategy effectiveness
   - Adjust thresholds as needed
   - Update business rules based on results 