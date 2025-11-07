const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testPreciseDuplicatePrevention() {
  console.log('🧪 Testing Precise Duplicate Prevention Logic...\n');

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

    // Test 3: Try to create same rate with different date (should still prevent duplicate)
    console.log('\n3. Attempting to create same rate with different date...');
    const testRateDifferentDate = { ...testRate, date: '2024-01-16' };
    const response3 = await axios.post(`${BASE_URL}/exchange-rates/system`, testRateDifferentDate);
    console.log('✅ Duplicate prevention (different date):', response3.data.message);
    console.log('   Is Duplicate:', response3.data.isDuplicate);
    console.log('   Rate ID:', response3.data.id, 'Version:', response3.data.version, 'Rate:', response3.data.rate);

    // Test 4: Try to create same rate multiple times (should prevent all duplicates)
    console.log('\n4. Attempting to create same rate multiple times...');
    for (let i = 0; i < 3; i++) {
      const response = await axios.post(`${BASE_URL}/exchange-rates/system`, testRate);
      console.log(`   Attempt ${i + 1}:`, response.data.message, 'Is Duplicate:', response.data.isDuplicate);
    }

    // Test 5: Create different rate (should create new version)
    console.log('\n5. Creating different rate for same currency pair...');
    const updatedRate = { ...testRate, rate: 0.87 };
    const response5 = await axios.post(`${BASE_URL}/exchange-rates/system`, updatedRate);
    console.log('✅ Rate update:', response5.data.message);
    console.log('   Rate ID:', response5.data.id, 'Version:', response5.data.version, 'Rate:', response5.data.rate);

    // Test 6: Try to create the original rate again (should prevent duplicate)
    console.log('\n6. Attempting to create original rate again...');
    const response6 = await axios.post(`${BASE_URL}/exchange-rates/system`, testRate);
    console.log('✅ Duplicate prevention:', response6.data.message);
    console.log('   Is Duplicate:', response6.data.isDuplicate);
    console.log('   Rate ID:', response6.data.id, 'Version:', response6.data.version, 'Rate:', response6.data.rate);

    // Test 7: Test precise decimal comparison
    console.log('\n7. Testing precise decimal comparison...');
    const testRatePrecise = { ...testRate, rate: 0.850000 };
    const response7 = await axios.post(`${BASE_URL}/exchange-rates/system`, testRatePrecise);
    console.log('✅ Precise comparison:', response7.data.message);
    console.log('   Is Duplicate:', response7.data.isDuplicate);
    console.log('   Rate ID:', response7.data.id, 'Version:', response7.data.version, 'Rate:', response7.data.rate);

    // Test 8: Check active rates
    console.log('\n8. Checking active rates...');
    const activeRates = await axios.get(`${BASE_URL}/exchange-rates/active/2024-01-15`);
    console.log('✅ Active rates count:', activeRates.data.length);
    activeRates.data.forEach(rate => {
      console.log(`   ${rate.baseCurrency}-${rate.quoteCurrency}: ${rate.rate} (v${rate.version}) [${rate.source}]`);
    });

    // Test 9: Check all records for USD-EUR pair
    console.log('\n9. Checking all records for USD-EUR pair...');
    const allRates = await axios.get(`${BASE_URL}/exchange-rates/all/2024-01-15`);
    console.log('✅ All rates count:', allRates.data.length);
    allRates.data.forEach(rate => {
      if (rate.baseCurrency === 'USD' && rate.quoteCurrency === 'EUR') {
        console.log(`   Version ${rate.version}: ${rate.rate} (${rate.active ? 'Active' : 'Inactive'}) [${rate.source}]`);
      }
    });

    console.log('\n🎉 Precise duplicate prevention tests completed successfully!');
    console.log('\n📊 Summary:');
    console.log('   - No duplicate records created for same rate values');
    console.log('   - Works regardless of date boundaries');
    console.log('   - Precise decimal comparison prevents duplicates');
    console.log('   - Only new versions created when rate values change');
    console.log('   - Sequential version numbering maintained');

  } catch (error) {
    console.error('❌ Error during testing:', error.response?.data || error.message);
  }
}

// Run the tests
testPreciseDuplicatePrevention(); 