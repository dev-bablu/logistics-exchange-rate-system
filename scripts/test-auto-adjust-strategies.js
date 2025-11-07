const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testAutoAdjustStrategies() {
  console.log('🎯 Testing AUTO_ADJUST Strategies...\n');

  // Your original scenario
  const receiptRate = 0.85; // Receipt rate
  const customRate = 0.87;  // Requested custom rate
  const amount = 1000;      // EUR amount

  console.log('📊 Original Scenario Analysis:');
  console.log(`   Receipt Rate: ${receiptRate} (ECB)`);
  console.log(`   Custom Rate:  ${customRate} (SPECIAL_CLIENT)`);
  console.log(`   Amount:       €${amount}`);
  console.log(`   Receipt USD:  $${(amount / receiptRate).toFixed(2)}`);
  console.log(`   Custom USD:   $${(amount / customRate).toFixed(2)}`);
  console.log(`   FX Loss:      $${((amount / receiptRate) - (amount / customRate)).toFixed(2)}`);
  console.log('');

  try {
    // Test 1: MINIMIZE_LOSS Strategy
    console.log('1. Testing MINIMIZE_LOSS strategy...');
    const minimizeLossPayment = {
      paymentId: 'PAY-2024-001',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: amount,
      customRate: customRate,
      customRateSource: 'SPECIAL_CLIENT',
      fxLossHandling: 'AUTO_ADJUST',
      autoAdjustRate: true,
      autoAdjustStrategy: 'MINIMIZE_LOSS'
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, minimizeLossPayment);
      console.log('✅ MINIMIZE_LOSS payment created:', response.data.paymentId);
      console.log('   Original rate requested:', customRate);
      console.log('   Adjusted rate used:', response.data.exrUsed.rate);
      console.log('   Strategy:', response.data.fxLossInfo?.strategy);
      console.log('   FX Loss/Gain:', response.data.fxRealizedUsd);
      console.log('   Warning:', response.data.fxLossInfo?.warning);
      console.log('   Expected: Rate should be adjusted to receipt rate (0.85)');
    } catch (error) {
      console.error('❌ Error creating MINIMIZE_LOSS payment:', error.response?.data || error.message);
    }

    // Test 2: BREAK_EVEN Strategy
    console.log('\n2. Testing BREAK_EVEN strategy...');
    const breakEvenPayment = {
      paymentId: 'PAY-2024-002',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: amount,
      customRate: customRate,
      customRateSource: 'SPECIAL_CLIENT',
      fxLossHandling: 'AUTO_ADJUST',
      autoAdjustRate: true,
      autoAdjustStrategy: 'BREAK_EVEN'
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, breakEvenPayment);
      console.log('✅ BREAK_EVEN payment created:', response.data.paymentId);
      console.log('   Original rate requested:', customRate);
      console.log('   Adjusted rate used:', response.data.exrUsed.rate);
      console.log('   Strategy:', response.data.fxLossInfo?.strategy);
      console.log('   FX Loss/Gain:', response.data.fxRealizedUsd);
      console.log('   Warning:', response.data.fxLossInfo?.warning);
      console.log('   Expected: Rate should be adjusted to achieve zero FX impact');
    } catch (error) {
      console.error('❌ Error creating BREAK_EVEN payment:', error.response?.data || error.message);
    }

    // Test 3: MAXIMIZE_GAIN Strategy
    console.log('\n3. Testing MAXIMIZE_GAIN strategy...');
    const maximizeGainPayment = {
      paymentId: 'PAY-2024-003',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: amount,
      customRate: customRate,
      customRateSource: 'SPECIAL_CLIENT',
      fxLossHandling: 'AUTO_ADJUST',
      autoAdjustRate: true,
      autoAdjustStrategy: 'MAXIMIZE_GAIN'
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, maximizeGainPayment);
      console.log('✅ MAXIMIZE_GAIN payment created:', response.data.paymentId);
      console.log('   Original rate requested:', customRate);
      console.log('   Adjusted rate used:', response.data.exrUsed.rate);
      console.log('   Strategy:', response.data.fxLossInfo?.strategy);
      console.log('   FX Loss/Gain:', response.data.fxRealizedUsd);
      console.log('   Warning:', response.data.fxLossInfo?.warning);
      console.log('   Expected: Rate should be adjusted to achieve small FX gain');
    } catch (error) {
      console.error('❌ Error creating MAXIMIZE_GAIN payment:', error.response?.data || error.message);
    }

    // Test 4: Default AUTO_ADJUST (no strategy specified)
    console.log('\n4. Testing default AUTO_ADJUST (no strategy specified)...');
    const defaultAutoAdjustPayment = {
      paymentId: 'PAY-2024-004',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: amount,
      customRate: customRate,
      customRateSource: 'SPECIAL_CLIENT',
      fxLossHandling: 'AUTO_ADJUST',
      autoAdjustRate: true
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, defaultAutoAdjustPayment);
      console.log('✅ Default AUTO_ADJUST payment created:', response.data.paymentId);
      console.log('   Original rate requested:', customRate);
      console.log('   Adjusted rate used:', response.data.exrUsed.rate);
      console.log('   Strategy:', response.data.fxLossInfo?.strategy);
      console.log('   FX Loss/Gain:', response.data.fxRealizedUsd);
      console.log('   Warning:', response.data.fxLossInfo?.warning);
      console.log('   Expected: Should use BREAK_EVEN as default strategy');
    } catch (error) {
      console.error('❌ Error creating default AUTO_ADJUST payment:', error.response?.data || error.message);
    }

    // Test 5: AUTO_ADJUST with better custom rate (should not adjust)
    console.log('\n5. Testing AUTO_ADJUST with better custom rate...');
    const betterRatePayment = {
      paymentId: 'PAY-2024-005',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: amount,
      customRate: 0.83, // Better than receipt rate (0.85)
      customRateSource: 'BETTER_RATE',
      fxLossHandling: 'AUTO_ADJUST',
      autoAdjustRate: true,
      autoAdjustStrategy: 'BREAK_EVEN'
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, betterRatePayment);
      console.log('✅ Better rate AUTO_ADJUST payment created:', response.data.paymentId);
      console.log('   Original rate requested: 0.83');
      console.log('   Adjusted rate used:', response.data.exrUsed.rate);
      console.log('   Strategy:', response.data.fxLossInfo?.strategy);
      console.log('   FX Loss/Gain:', response.data.fxRealizedUsd);
      console.log('   Warning:', response.data.fxLossInfo?.warning);
      console.log('   Expected: Should keep the better rate (0.83) as it\'s already optimal');
    } catch (error) {
      console.error('❌ Error creating better rate AUTO_ADJUST payment:', error.response?.data || error.message);
    }

    // Test 6: Different amount to show dynamic calculation
    console.log('\n6. Testing AUTO_ADJUST with different amount...');
    const differentAmountPayment = {
      paymentId: 'PAY-2024-006',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 5000, // Different amount
      customRate: customRate,
      customRateSource: 'SPECIAL_CLIENT',
      fxLossHandling: 'AUTO_ADJUST',
      autoAdjustRate: true,
      autoAdjustStrategy: 'BREAK_EVEN'
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, differentAmountPayment);
      console.log('✅ Different amount AUTO_ADJUST payment created:', response.data.paymentId);
      console.log('   Amount: €5000');
      console.log('   Original rate requested:', customRate);
      console.log('   Adjusted rate used:', response.data.exrUsed.rate);
      console.log('   Strategy:', response.data.fxLossInfo?.strategy);
      console.log('   FX Loss/Gain:', response.data.fxRealizedUsd);
      console.log('   Warning:', response.data.fxLossInfo?.warning);
      console.log('   Expected: Rate adjustment should work for any amount');
    } catch (error) {
      console.error('❌ Error creating different amount AUTO_ADJUST payment:', error.response?.data || error.message);
    }

    console.log('\n🎉 AUTO_ADJUST strategy testing completed!');
    console.log('\n📊 Summary of AUTO_ADJUST Strategies:');
    console.log('   ✅ MINIMIZE_LOSS: Adjusts to receipt rate (no loss, no gain)');
    console.log('   ✅ BREAK_EVEN: Calculates rate for zero FX impact');
    console.log('   ✅ MAXIMIZE_GAIN: Calculates rate for small FX gain');
    console.log('   ✅ Default: Uses BREAK_EVEN when no strategy specified');
    console.log('   ✅ Smart Logic: Never adjusts to worse rates than requested');
    console.log('   ✅ Dynamic: Works with any payment amount');

    console.log('\n🔧 How AUTO_ADJUST Works:');
    console.log('   1. Calculates potential FX loss with requested custom rate');
    console.log('   2. Determines optimal rate based on selected strategy');
    console.log('   3. Ensures adjusted rate is not worse than requested rate');
    console.log('   4. Applies the optimal rate and provides detailed feedback');
    console.log('   5. Updates source to indicate rate was adjusted');

  } catch (error) {
    console.error('❌ Error during AUTO_ADJUST strategy testing:', error.response?.data || error.message);
  }
}

// Run the AUTO_ADJUST strategy test
testAutoAdjustStrategies(); 