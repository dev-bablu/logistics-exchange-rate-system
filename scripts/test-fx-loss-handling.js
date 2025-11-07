const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testFxLossHandling() {
  console.log('🎯 Testing FX Loss Handling Scenarios...\n');

  try {
    // Test 1: ALLOW_LOSS (default behavior)
    console.log('1. Testing ALLOW_LOSS scenario...');
    const allowLossPayment = {
      paymentId: 'PAY-2024-001',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      customRate: 0.87,
      customRateSource: 'SPECIAL_CLIENT',
      fxLossHandling: 'ALLOW_LOSS'
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, allowLossPayment);
      console.log('✅ ALLOW_LOSS payment created:', response.data.paymentId);
      console.log('   Rate used:', response.data.exrUsed.rate);
      console.log('   FX Loss:', response.data.fxRealizedUsd);
      console.log('   Amount USD:', response.data.amountBaseUsd);
    } catch (error) {
      console.error('❌ Error creating ALLOW_LOSS payment:', error.response?.data || error.message);
    }

    // Test 2: PREVENT_LOSS (should fail with high loss)
    console.log('\n2. Testing PREVENT_LOSS scenario (should fail)...');
    const preventLossPayment = {
      paymentId: 'PAY-2024-002',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      customRate: 0.87,
      customRateSource: 'SPECIAL_CLIENT',
      fxLossHandling: 'PREVENT_LOSS',
      maxFxLoss: 10.00
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, preventLossPayment);
      console.log('❌ PREVENT_LOSS payment should have failed but succeeded');
    } catch (error) {
      console.log('✅ PREVENT_LOSS payment correctly rejected:', error.response?.data?.message);
    }

    // Test 3: PREVENT_LOSS (should succeed with acceptable loss)
    console.log('\n3. Testing PREVENT_LOSS scenario (should succeed)...');
    const preventLossSuccessPayment = {
      paymentId: 'PAY-2024-003',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      customRate: 0.87,
      customRateSource: 'SPECIAL_CLIENT',
      fxLossHandling: 'PREVENT_LOSS',
      maxFxLoss: 50.00
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, preventLossSuccessPayment);
      console.log('✅ PREVENT_LOSS payment created (within limit):', response.data.paymentId);
      console.log('   Rate used:', response.data.exrUsed.rate);
      console.log('   FX Loss:', response.data.fxRealizedUsd);
      console.log('   Max allowed:', response.data.fxLossInfo?.maxAllowed);
    } catch (error) {
      console.error('❌ Error creating PREVENT_LOSS payment:', error.response?.data || error.message);
    }

    // Test 4: WARN_LOSS (should warn but proceed)
    console.log('\n4. Testing WARN_LOSS scenario...');
    const warnLossPayment = {
      paymentId: 'PAY-2024-004',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      customRate: 0.87,
      customRateSource: 'SPECIAL_CLIENT',
      fxLossHandling: 'WARN_LOSS',
      maxFxLoss: 10.00
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, warnLossPayment);
      console.log('✅ WARN_LOSS payment created:', response.data.paymentId);
      console.log('   Rate used:', response.data.exrUsed.rate);
      console.log('   FX Loss:', response.data.fxRealizedUsd);
      console.log('   Warning:', response.data.fxLossInfo?.warning);
    } catch (error) {
      console.error('❌ Error creating WARN_LOSS payment:', error.response?.data || error.message);
    }

    // Test 5: AUTO_ADJUST (should adjust rate to minimize loss)
    console.log('\n5. Testing AUTO_ADJUST scenario...');
    const autoAdjustPayment = {
      paymentId: 'PAY-2024-005',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      customRate: 0.87,
      customRateSource: 'SPECIAL_CLIENT',
      fxLossHandling: 'AUTO_ADJUST',
      autoAdjustRate: true
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, autoAdjustPayment);
      console.log('✅ AUTO_ADJUST payment created:', response.data.paymentId);
      console.log('   Original rate requested: 0.87');
      console.log('   Adjusted rate used:', response.data.exrUsed.rate);
      console.log('   Source:', response.data.exrUsed.source);
      console.log('   FX Loss:', response.data.fxRealizedUsd);
      console.log('   Warning:', response.data.fxLossInfo?.warning);
    } catch (error) {
      console.error('❌ Error creating AUTO_ADJUST payment:', error.response?.data || error.message);
    }

    // Test 6: Standard payment (no custom rate, no FX loss handling)
    console.log('\n6. Testing standard payment (no custom rate)...');
    const standardPayment = {
      paymentId: 'PAY-2024-006',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, standardPayment);
      console.log('✅ Standard payment created:', response.data.paymentId);
      console.log('   Rate used:', response.data.exrUsed.rate);
      console.log('   Source:', response.data.exrUsed.source);
      console.log('   FX Loss:', response.data.fxRealizedUsd);
      console.log('   FX Loss Info:', response.data.fxLossInfo ? 'Present' : 'Not present');
    } catch (error) {
      console.error('❌ Error creating standard payment:', error.response?.data || error.message);
    }

    // Test 7: Custom rate with gain (should not trigger warnings)
    console.log('\n7. Testing custom rate with FX gain...');
    const gainPayment = {
      paymentId: 'PAY-2024-007',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      customRate: 0.83, // Better rate than receipt (0.85)
      customRateSource: 'BETTER_RATE',
      fxLossHandling: 'WARN_LOSS',
      maxFxLoss: 10.00
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, gainPayment);
      console.log('✅ Gain payment created:', response.data.paymentId);
      console.log('   Rate used:', response.data.exrUsed.rate);
      console.log('   FX Gain/Loss:', response.data.fxRealizedUsd);
      console.log('   Warning:', response.data.fxLossInfo?.warning || 'None (gain scenario)');
    } catch (error) {
      console.error('❌ Error creating gain payment:', error.response?.data || error.message);
    }

    console.log('\n🎉 FX Loss Handling testing completed!');
    console.log('\n📊 Summary of FX Loss Handling Options:');
    console.log('   ✅ ALLOW_LOSS: Always proceed (default)');
    console.log('   ✅ PREVENT_LOSS: Reject if loss exceeds maxFxLoss');
    console.log('   ✅ WARN_LOSS: Proceed but warn if loss exceeds maxFxLoss');
    console.log('   ✅ AUTO_ADJUST: Automatically adjust rate to minimize loss');
    console.log('   ✅ Standard payments: No FX loss handling applied');
    console.log('   ✅ Gain scenarios: No warnings (positive FX impact)');

    console.log('\n🔧 Business Use Cases:');
    console.log('   - ALLOW_LOSS: High-value clients, strategic relationships');
    console.log('   - PREVENT_LOSS: Risk-averse scenarios, compliance requirements');
    console.log('   - WARN_LOSS: Standard business with monitoring');
    console.log('   - AUTO_ADJUST: Automated systems, margin optimization');

  } catch (error) {
    console.error('❌ Error during FX loss handling testing:', error.response?.data || error.message);
  }
}

// Run the FX loss handling test
testFxLossHandling(); 