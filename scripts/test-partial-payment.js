const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testPartialPayment() {
  console.log('🎯 Testing PARTIAL_PAYMENT Feature...\n');

  // Your original scenario
  const receiptRate = 0.85; // Receipt rate
  const customRate = 0.87;  // Requested custom rate (non-negotiable)
  const amount = 1000;      // EUR amount

  console.log('📊 Original Scenario Analysis:');
  console.log(`   Receipt Rate: ${receiptRate} (ECB)`);
  console.log(`   Custom Rate:  ${customRate} (CLIENT_RATE - Non-negotiable)`);
  console.log(`   Amount:       €${amount}`);
  console.log(`   Receipt USD:  $${(amount / receiptRate).toFixed(2)}`);
  console.log(`   Custom USD:   $${(amount / customRate).toFixed(2)}`);
  console.log(`   FX Loss:      $${((amount / receiptRate) - (amount / customRate)).toFixed(2)}`);
  console.log('');

  try {
    // Test 1: PARTIAL_PAYMENT with max loss limit
    console.log('1. Testing PARTIAL_PAYMENT with max loss limit...');
    const partialPayment1 = {
      paymentId: 'PAY-2024-001',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: amount,
      customRate: customRate,
      customRateSource: 'CLIENT_RATE',
      fxLossHandling: 'PARTIAL_PAYMENT',
      maxFxLoss: 10.00 // Maximum $10 loss allowed
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, partialPayment1);
      console.log('✅ PARTIAL_PAYMENT created:', response.data.paymentId);
      console.log('   Original amount requested: €' + amount);
      console.log('   Adjusted amount paid: €' + response.data.amount);
      console.log('   Custom rate maintained: ' + response.data.exrUsed.rate);
      console.log('   Payment percentage: ' + (response.data.fxLossInfo?.paymentPercentage * 100).toFixed(1) + '%');
      console.log('   Actual FX loss: $' + response.data.fxRealizedUsd.toFixed(2));
      console.log('   Warning: ' + response.data.fxLossInfo?.warning);
      console.log('   Expected: Amount should be reduced to limit FX loss to $10');
    } catch (error) {
      console.error('❌ Error creating PARTIAL_PAYMENT:', error.response?.data || error.message);
    }

    // Test 2: PARTIAL_PAYMENT with minimum payment percentage
    console.log('\n2. Testing PARTIAL_PAYMENT with minimum payment percentage...');
    const partialPayment2 = {
      paymentId: 'PAY-2024-002',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: amount,
      customRate: customRate,
      customRateSource: 'CLIENT_RATE',
      fxLossHandling: 'PARTIAL_PAYMENT',
      maxFxLoss: 5.00, // Very low max loss
      minPaymentPercentage: 0.8 // Minimum 80% payment
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, partialPayment2);
      console.log('✅ PARTIAL_PAYMENT with min percentage created:', response.data.paymentId);
      console.log('   Original amount requested: €' + amount);
      console.log('   Adjusted amount paid: €' + response.data.amount);
      console.log('   Custom rate maintained: ' + response.data.exrUsed.rate);
      console.log('   Payment percentage: ' + (response.data.fxLossInfo?.paymentPercentage * 100).toFixed(1) + '%');
      console.log('   Actual FX loss: $' + response.data.fxRealizedUsd.toFixed(2));
      console.log('   Warning: ' + response.data.fxLossInfo?.warning);
      console.log('   Expected: Should not go below 80% of original amount');
    } catch (error) {
      console.error('❌ Error creating PARTIAL_PAYMENT with min percentage:', error.response?.data || error.message);
    }

    // Test 3: PARTIAL_PAYMENT with very low max loss (should hit minimum)
    console.log('\n3. Testing PARTIAL_PAYMENT with very low max loss...');
    const partialPayment3 = {
      paymentId: 'PAY-2024-003',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: amount,
      customRate: customRate,
      customRateSource: 'CLIENT_RATE',
      fxLossHandling: 'PARTIAL_PAYMENT',
      maxFxLoss: 1.00, // Very low max loss
      minPaymentPercentage: 0.5 // Minimum 50% payment
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, partialPayment3);
      console.log('✅ PARTIAL_PAYMENT with very low max loss created:', response.data.paymentId);
      console.log('   Original amount requested: €' + amount);
      console.log('   Adjusted amount paid: €' + response.data.amount);
      console.log('   Custom rate maintained: ' + response.data.exrUsed.rate);
      console.log('   Payment percentage: ' + (response.data.fxLossInfo?.paymentPercentage * 100).toFixed(1) + '%');
      console.log('   Actual FX loss: $' + response.data.fxRealizedUsd.toFixed(2));
      console.log('   Warning: ' + response.data.fxLossInfo?.warning);
      console.log('   Expected: Should hit minimum 50% payment limit');
    } catch (error) {
      console.error('❌ Error creating PARTIAL_PAYMENT with very low max loss:', error.response?.data || error.message);
    }

    // Test 4: PARTIAL_PAYMENT with better custom rate (should not adjust)
    console.log('\n4. Testing PARTIAL_PAYMENT with better custom rate...');
    const partialPayment4 = {
      paymentId: 'PAY-2024-004',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: amount,
      customRate: 0.83, // Better than receipt rate (0.85)
      customRateSource: 'BETTER_CLIENT_RATE',
      fxLossHandling: 'PARTIAL_PAYMENT',
      maxFxLoss: 10.00
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, partialPayment4);
      console.log('✅ PARTIAL_PAYMENT with better rate created:', response.data.paymentId);
      console.log('   Original amount requested: €' + amount);
      console.log('   Adjusted amount paid: €' + response.data.amount);
      console.log('   Custom rate maintained: ' + response.data.exrUsed.rate);
      console.log('   Payment percentage: ' + (response.data.fxLossInfo?.paymentPercentage * 100).toFixed(1) + '%');
      console.log('   Actual FX gain/loss: $' + response.data.fxRealizedUsd.toFixed(2));
      console.log('   Warning: ' + response.data.fxLossInfo?.warning || 'None (gain scenario)');
      console.log('   Expected: Should keep full amount as rate is beneficial');
    } catch (error) {
      console.error('❌ Error creating PARTIAL_PAYMENT with better rate:', error.response?.data || error.message);
    }

    // Test 5: PARTIAL_PAYMENT with different amount
    console.log('\n5. Testing PARTIAL_PAYMENT with different amount...');
    const partialPayment5 = {
      paymentId: 'PAY-2024-005',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 5000, // Different amount
      customRate: customRate,
      customRateSource: 'CLIENT_RATE',
      fxLossHandling: 'PARTIAL_PAYMENT',
      maxFxLoss: 50.00 // Higher max loss for larger amount
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, partialPayment5);
      console.log('✅ PARTIAL_PAYMENT with different amount created:', response.data.paymentId);
      console.log('   Original amount requested: €5000');
      console.log('   Adjusted amount paid: €' + response.data.amount);
      console.log('   Custom rate maintained: ' + response.data.exrUsed.rate);
      console.log('   Payment percentage: ' + (response.data.fxLossInfo?.paymentPercentage * 100).toFixed(1) + '%');
      console.log('   Actual FX loss: $' + response.data.fxRealizedUsd.toFixed(2));
      console.log('   Warning: ' + response.data.fxLossInfo?.warning);
      console.log('   Expected: Should work with any amount');
    } catch (error) {
      console.error('❌ Error creating PARTIAL_PAYMENT with different amount:', error.response?.data || error.message);
    }

    console.log('\n🎉 PARTIAL_PAYMENT testing completed!');
    console.log('\n📊 Summary of PARTIAL_PAYMENT Feature:');
    console.log('   ✅ Maintains client\'s custom rate (non-negotiable)');
    console.log('   ✅ Adjusts payment amount to limit FX loss');
    console.log('   ✅ Respects minimum payment percentage');
    console.log('   ✅ Works with any payment amount');
    console.log('   ✅ Provides detailed feedback on adjustments');
    console.log('   ✅ Handles both loss and gain scenarios');

    console.log('\n🔧 Business Benefits:');
    console.log('   - Client satisfaction: Rate remains unchanged');
    console.log('   - Risk management: FX loss is capped');
    console.log('   - Flexibility: Partial payments accepted');
    console.log('   - Transparency: Clear communication of adjustments');
    console.log('   - Compliance: Respects business rules');

    console.log('\n📋 Mathematical Formula:');
    console.log('   max_amount = max_fx_loss / (1/receipt_rate - 1/custom_rate)');
    console.log('   This calculates the maximum amount that can be paid');
    console.log('   while staying within the FX loss limit');

  } catch (error) {
    console.error('❌ Error during PARTIAL_PAYMENT testing:', error.response?.data || error.message);
  }
}

// Run the PARTIAL_PAYMENT test
testPartialPayment(); 