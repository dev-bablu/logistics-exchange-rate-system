const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testSwaggerEndpoints() {
  console.log('🚀 Testing Exchange Rate System API endpoints...\n');

  try {
    // Test health check
    console.log('1. Testing health check...');
    const healthResponse = await axios.get(`${BASE_URL}/admin/health`);
    console.log('✅ Health check:', healthResponse.data);

    // Test creating a system exchange rate
    console.log('\n2. Testing create system exchange rate...');
    const systemRateData = {
      date: '2024-01-15',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.85,
      source: 'ECB'
    };
    const systemRateResponse = await axios.post(`${BASE_URL}/exchange-rates/system`, systemRateData);
    console.log('✅ System rate created:', systemRateResponse.data);

    // Test creating an override
    console.log('\n3. Testing create exchange rate override...');
    const overrideData = {
      date: '2024-01-15',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.87,
      overriddenById: 1,
      reason: 'Special client rate'
    };
    const overrideResponse = await axios.post(`${BASE_URL}/exchange-rates/override`, overrideData);
    console.log('✅ Override created:', overrideResponse.data);

    // Test getting effective rate
    console.log('\n4. Testing get effective rate...');
    const effectiveRateResponse = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
      params: {
        date: '2024-01-15',
        baseCurrency: 'USD',
        quoteCurrency: 'EUR'
      }
    });
    console.log('✅ Effective rate:', effectiveRateResponse.data);

    // Test creating a receipt
    console.log('\n5. Testing create receipt...');
    const receiptData = {
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000.50
    };
    const receiptResponse = await axios.post(`${BASE_URL}/receipts`, receiptData);
    console.log('✅ Receipt created:', receiptResponse.data);

    // Test creating a payment
    console.log('\n6. Testing create payment...');
    const paymentData = {
      paymentId: 'PAY-2024-001',
      receiptId: 'REC-2024-001',
      date: '2024-01-15',
      currency: 'EUR',
      amount: 1000.50
    };
    const paymentResponse = await axios.post(`${BASE_URL}/payments`, paymentData);
    console.log('✅ Payment created:', paymentResponse.data);

    // Test getting all receipts
    console.log('\n7. Testing get all receipts...');
    const receiptsResponse = await axios.get(`${BASE_URL}/receipts`);
    console.log('✅ Receipts:', receiptsResponse.data);

    // Test getting all payments
    console.log('\n8. Testing get all payments...');
    const paymentsResponse = await axios.get(`${BASE_URL}/payments`);
    console.log('✅ Payments:', paymentsResponse.data);

    // Test getting system stats
    console.log('\n9. Testing get system stats...');
    const statsResponse = await axios.get(`${BASE_URL}/admin/stats`);
    console.log('✅ System stats:', statsResponse.data);

    console.log('\n🎉 All tests completed successfully!');
    console.log(`📖 Swagger documentation available at: ${BASE_URL}/api`);

  } catch (error) {
    console.error('❌ Error testing endpoints:', error.response?.data || error.message);
    console.log(`\n💡 Make sure the server is running on ${BASE_URL}`);
    console.log(`📖 Swagger documentation available at: ${BASE_URL}/api`);
  }
}

// Run the tests
testSwaggerEndpoints(); 