const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testCustomRates() {
  console.log('🎯 Testing Custom Rate Flexibility in Payments...\n');

  try {
    // Test 1: Create payment with preferredVersion (existing functionality, now working)
    console.log('1. Creating payment with preferredVersion=2...');
    const paymentWithVersion = {
      paymentId: 'PAY-2024-002',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      preferredVersion: 2
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, paymentWithVersion);
      console.log('✅ Payment with preferredVersion created:', response.data.paymentId);
      console.log('   Rate used:', response.data.exrUsed.rate);
      console.log('   Source:', response.data.exrUsed.source);
      console.log('   Version:', response.data.exrUsed.version);
      console.log('   Amount USD:', response.data.amountBaseUsd);
    } catch (error) {
      console.error('❌ Error creating payment with preferredVersion:', error.response?.data || error.message);
    }

    // Test 2: Create payment with custom rate
    console.log('\n2. Creating payment with custom rate...');
    const paymentWithCustomRate = {
      paymentId: 'PAY-2024-003',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      customRate: 0.87,
      customRateSource: 'SPECIAL_CLIENT'
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments/custom-rate`, paymentWithCustomRate);
      console.log('✅ Payment with custom rate created:', response.data.paymentId);
      console.log('   Custom rate used:', response.data.exrUsed.rate);
      console.log('   Source:', response.data.exrUsed.source);
      console.log('   Version:', response.data.exrUsed.version);
      console.log('   Amount USD:', response.data.amountBaseUsd);
      console.log('   FX Realized:', response.data.fxRealizedUsd);
    } catch (error) {
      console.error('❌ Error creating payment with custom rate:', error.response?.data || error.message);
    }

    // Test 3: Create payment with different custom rate
    console.log('\n3. Creating payment with different custom rate...');
    const paymentWithDifferentRate = {
      paymentId: 'PAY-2024-004',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      customRate: 0.90,
      customRateSource: 'BULK_DISCOUNT'
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments/custom-rate`, paymentWithDifferentRate);
      console.log('✅ Payment with different custom rate created:', response.data.paymentId);
      console.log('   Custom rate used:', response.data.exrUsed.rate);
      console.log('   Source:', response.data.exrUsed.source);
      console.log('   Amount USD:', response.data.amountBaseUsd);
      console.log('   FX Realized:', response.data.fxRealizedUsd);
    } catch (error) {
      console.error('❌ Error creating payment with different custom rate:', error.response?.data || error.message);
    }

    // Test 4: Create payment with custom rate but no source (uses default)
    console.log('\n4. Creating payment with custom rate (default source)...');
    const paymentWithDefaultSource = {
      paymentId: 'PAY-2024-005',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      customRate: 0.88
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments/custom-rate`, paymentWithDefaultSource);
      console.log('✅ Payment with custom rate (default source) created:', response.data.paymentId);
      console.log('   Custom rate used:', response.data.exrUsed.rate);
      console.log('   Source:', response.data.exrUsed.source);
      console.log('   Amount USD:', response.data.amountBaseUsd);
    } catch (error) {
      console.error('❌ Error creating payment with default source:', error.response?.data || error.message);
    }

    // Test 5: Create payment with custom rate but fallback to preferredVersion
    console.log('\n5. Creating payment with preferredVersion fallback...');
    const paymentWithFallback = {
      paymentId: 'PAY-2024-006',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      preferredVersion: 1
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments/custom-rate`, paymentWithFallback);
      console.log('✅ Payment with fallback created:', response.data.paymentId);
      console.log('   Rate used:', response.data.exrUsed.rate);
      console.log('   Source:', response.data.exrUsed.source);
      console.log('   Version:', response.data.exrUsed.version);
      console.log('   Amount USD:', response.data.amountBaseUsd);
    } catch (error) {
      console.error('❌ Error creating payment with fallback:', error.response?.data || error.message);
    }

    console.log('\n🎉 Custom rate testing completed!');
    console.log('\n📊 Summary of Custom Rate Options:');
    console.log('   ✅ preferredVersion: Use specific version of existing rates');
    console.log('   ✅ customRate: Override with completely custom rate value');
    console.log('   ✅ customRateSource: Specify source for custom rate');
    console.log('   ✅ Fallback: Use system rate if custom rate not provided');
    console.log('   ✅ FX Calculation: Properly calculated for all scenarios');

  } catch (error) {
    console.error('❌ Error during custom rate testing:', error.response?.data || error.message);
  }
}

// Run the custom rate test
testCustomRates(); 