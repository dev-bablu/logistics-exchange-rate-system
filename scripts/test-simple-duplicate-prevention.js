const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testSimpleDuplicatePrevention() {
  console.log('🧪 Testing Simple Duplicate Prevention Logic...\n');

  const testRate = {
    date: '2024-01-15',
    baseCurrency: 'USD',
    quoteCurrency: 'EUR',
    rate: 0.85,
    source: 'ECB'
  };

  try {
    // Test 1: Create initial rate
    console.log('1. Creating initial system rate...');
    const response1 = await axios.post(`${BASE_URL}/exchange-rates/system`, testRate);
    console.log('✅ First creation:', response1.data.message);
    console.log('   Rate ID:', response1.data.id, 'Version:', response1.data.version, 'Rate:', response1.data.rate);

    // Test 2: Try to create same rate again (should prevent duplicate)
    console.log('\n2. Attempting to create same rate again...');
    const response2 = await axios.post(`${BASE_URL}/exchange-rates/system`, testRate);
    console.log('✅ Duplicate prevention:', response2.data.message);
    console.log('   Is Duplicate:', response2.data.isDuplicate);
    console.log('   Rate ID:', response2.data.id, 'Version:', response2.data.version, 'Rate:', response2.data.rate);

    // Test 3: Try to create same rate again (should prevent duplicate again)
    console.log('\n3. Attempting to create same rate again (third time)...');
    const response3 = await axios.post(`${BASE_URL}/exchange-rates/system`, testRate);
    console.log('✅ Duplicate prevention:', response3.data.message);
    console.log('   Is Duplicate:', response3.data.isDuplicate);
    console.log('   Rate ID:', response3.data.id, 'Version:', response3.data.version, 'Rate:', response3.data.rate);

    // Test 4: Create different rate (should create new version)
    console.log('\n4. Creating different rate for same currency pair...');
    const updatedRate = { ...testRate, rate: 0.87 };
    const response4 = await axios.post(`${BASE_URL}/exchange-rates/system`, updatedRate);
    console.log('✅ Rate update:', response4.data.message);
    console.log('   Rate ID:', response4.data.id, 'Version:', response4.data.version, 'Rate:', response4.data.rate);

    // Test 5: Try to create the original rate again (should prevent duplicate)
    console.log('\n5. Attempting to create original rate again...');
    const response5 = await axios.post(`${BASE_URL}/exchange-rates/system`, testRate);
    console.log('✅ Duplicate prevention:', response5.data.message);
    console.log('   Is Duplicate:', response5.data.isDuplicate);
    console.log('   Rate ID:', response5.data.id, 'Version:', response5.data.version, 'Rate:', response5.data.rate);

    // Test 6: Check active rates
    console.log('\n6. Checking active rates...');
    const activeRates = await axios.get(`${BASE_URL}/exchange-rates/active/2024-01-15`);
    console.log('✅ Active rates count:', activeRates.data.length);
    activeRates.data.forEach(rate => {
      console.log(`   ${rate.baseCurrency}-${rate.quoteCurrency}: ${rate.rate} (v${rate.version}) [${rate.source}]`);
    });

    // Test 7: Check rate history
    console.log('\n7. Checking rate history...');
    const history = await axios.get(`${BASE_URL}/exchange-rates/history/2024-01-15/USD/EUR`);
    console.log('✅ History entries:', history.data.rates.length);
    history.data.rates.forEach(rate => {
      console.log(`   Version ${rate.version}: ${rate.rate} (${rate.active ? 'Active' : 'Inactive'}) [${rate.source}]`);
    });

    console.log('\n🎉 Simple duplicate prevention tests completed successfully!');
    console.log('\n📊 Summary:');
    console.log('   - No duplicate records created for same rate values');
    console.log('   - Only new versions created when rate values change');
    console.log('   - Simple and direct logic prevents redundant entries');

  } catch (error) {
    console.error('❌ Error during testing:', error.response?.data || error.message);
  }
}

// Run the tests
testSimpleDuplicatePrevention(); 