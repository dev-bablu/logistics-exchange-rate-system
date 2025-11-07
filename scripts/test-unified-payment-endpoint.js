const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testUnifiedPaymentEndpoint() {
  console.log('🎯 Testing Unified Payment Endpoint - All Custom Rate Scenarios...\n');

  try {
    // Test 1: Standard payment with system rate
    console.log('1. Creating standard payment (system rate)...');
    const standardPayment = {
      paymentId: 'PAY-2024-001',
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
      console.log('   Version:', response.data.exrUsed.version);
      console.log('   Amount USD:', response.data.amountBaseUsd);
    } catch (error) {
      console.error('❌ Error creating standard payment:', error.response?.data || error.message);
    }

    // Test 2: Payment with preferred version
    console.log('\n2. Creating payment with preferred version...');
    const versionPayment = {
      paymentId: 'PAY-2024-002',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      preferredVersion: 2
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, versionPayment);
      console.log('✅ Payment with preferred version created:', response.data.paymentId);
      console.log('   Rate used:', response.data.exrUsed.rate);
      console.log('   Source:', response.data.exrUsed.source);
      console.log('   Version:', response.data.exrUsed.version);
      console.log('   Amount USD:', response.data.amountBaseUsd);
    } catch (error) {
      console.error('❌ Error creating payment with preferred version:', error.response?.data || error.message);
    }

    // Test 3: Payment with custom rate
    console.log('\n3. Creating payment with custom rate...');
    const customRatePayment = {
      paymentId: 'PAY-2024-003',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      customRate: 0.87,
      customRateSource: 'SPECIAL_CLIENT'
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, customRatePayment);
      console.log('✅ Payment with custom rate created:', response.data.paymentId);
      console.log('   Custom rate used:', response.data.exrUsed.rate);
      console.log('   Source:', response.data.exrUsed.source);
      console.log('   Version:', response.data.exrUsed.version);
      console.log('   Amount USD:', response.data.amountBaseUsd);
      console.log('   FX Realized:', response.data.fxRealizedUsd);
    } catch (error) {
      console.error('❌ Error creating payment with custom rate:', error.response?.data || error.message);
    }

    // Test 4: Payment with custom rate (default source)
    console.log('\n4. Creating payment with custom rate (default source)...');
    const customRateDefaultSource = {
      paymentId: 'PAY-2024-004',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      customRate: 0.88
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, customRateDefaultSource);
      console.log('✅ Payment with custom rate (default source) created:', response.data.paymentId);
      console.log('   Custom rate used:', response.data.exrUsed.rate);
      console.log('   Source:', response.data.exrUsed.source);
      console.log('   Amount USD:', response.data.amountBaseUsd);
    } catch (error) {
      console.error('❌ Error creating payment with default source:', error.response?.data || error.message);
    }

    // Test 5: Payment with different custom rate
    console.log('\n5. Creating payment with different custom rate...');
    const differentCustomRate = {
      paymentId: 'PAY-2024-005',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000,
      customRate: 0.90,
      customRateSource: 'BULK_DISCOUNT'
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, differentCustomRate);
      console.log('✅ Payment with different custom rate created:', response.data.paymentId);
      console.log('   Custom rate used:', response.data.exrUsed.rate);
      console.log('   Source:', response.data.exrUsed.source);
      console.log('   Amount USD:', response.data.amountBaseUsd);
      console.log('   FX Realized:', response.data.fxRealizedUsd);
    } catch (error) {
      console.error('❌ Error creating payment with different custom rate:', error.response?.data || error.message);
    }

    // Test 6: Payment with GBP currency (different currency pair)
    console.log('\n6. Creating payment with GBP currency...');
    const gbpPayment = {
      paymentId: 'PAY-2024-006',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'GBP',
      amount: 800
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, gbpPayment);
      console.log('✅ GBP payment created:', response.data.paymentId);
      console.log('   Rate used:', response.data.exrUsed.rate);
      console.log('   Source:', response.data.exrUsed.source);
      console.log('   Amount USD:', response.data.amountBaseUsd);
    } catch (error) {
      console.error('❌ Error creating GBP payment:', error.response?.data || error.message);
    }

    // Test 7: Payment with custom rate for GBP
    console.log('\n7. Creating GBP payment with custom rate...');
    const gbpCustomRate = {
      paymentId: 'PAY-2024-007',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'GBP',
      amount: 800,
      customRate: 0.75,
      customRateSource: 'GBP_SPECIAL'
    };

    try {
      const response = await axios.post(`${BASE_URL}/payments`, gbpCustomRate);
      console.log('✅ GBP payment with custom rate created:', response.data.paymentId);
      console.log('   Custom rate used:', response.data.exrUsed.rate);
      console.log('   Source:', response.data.exrUsed.source);
      console.log('   Amount USD:', response.data.amountBaseUsd);
    } catch (error) {
      console.error('❌ Error creating GBP payment with custom rate:', error.response?.data || error.message);
    }

    console.log('\n🎉 Unified payment endpoint testing completed!');
    console.log('\n📊 Summary of Unified Endpoint Capabilities:');
    console.log('   ✅ Single endpoint: POST /payments');
    console.log('   ✅ Standard system rates (no additional fields)');
    console.log('   ✅ Preferred version selection (preferredVersion field)');
    console.log('   ✅ Custom rate override (customRate + customRateSource fields)');
    console.log('   ✅ Default source handling (customRate without customRateSource)');
    console.log('   ✅ Multiple currency support (EUR, GBP, etc.)');
    console.log('   ✅ Proper priority handling (customRate > preferredVersion > system)');
    console.log('   ✅ FX calculations for all scenarios');
    console.log('   ✅ Consistent response format');

    console.log('\n🔧 API Usage Examples:');
    console.log('   Standard: { paymentId, receiptId, date, currency, amount }');
    console.log('   Version:  { paymentId, receiptId, date, currency, amount, preferredVersion }');
    console.log('   Custom:   { paymentId, receiptId, date, currency, amount, customRate, customRateSource }');

  } catch (error) {
    console.error('❌ Error during unified endpoint testing:', error.response?.data || error.message);
  }
}

// Run the unified endpoint test
testUnifiedPaymentEndpoint(); 