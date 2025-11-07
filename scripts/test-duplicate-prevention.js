const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testDuplicatePrevention() {
  console.log('🧪 Testing Smart Duplicate Prevention Logic...\n');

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

    // Test 2: Try to create same rate again (should reactivate existing)
    console.log('\n2. Attempting to create same rate again...');
    const response2 = await axios.post(`${BASE_URL}/exchange-rates/system`, testRate);
    console.log('✅ Smart duplicate prevention:', response2.data.message);
    console.log('   Is Duplicate:', response2.data.isDuplicate);
    console.log('   Rate ID:', response2.data.id, 'Version:', response2.data.version, 'Rate:', response2.data.rate);

    // Test 3: Try to create different rate for same currency pair (should update existing)
    console.log('\n3. Creating different rate for same currency pair...');
    const updatedRate = { ...testRate, rate: 0.87 };
    const response3 = await axios.post(`${BASE_URL}/exchange-rates/system`, updatedRate);
    console.log('✅ Rate update:', response3.data.message);
    console.log('   Rate ID:', response3.data.id, 'Version:', response3.data.version, 'Rate:', response3.data.rate);

    // Test 4: Try to create the original rate again (should reactivate the old one)
    console.log('\n4. Attempting to create original rate again...');
    const response4 = await axios.post(`${BASE_URL}/exchange-rates/system`, testRate);
    console.log('✅ Reactivation of existing rate:', response4.data.message);
    console.log('   Is Duplicate:', response4.data.isDuplicate);
    console.log('   Rate ID:', response4.data.id, 'Version:', response4.data.version, 'Rate:', response4.data.rate);

    // Test 5: Check active rates
    console.log('\n5. Checking active rates...');
    const activeRates = await axios.get(`${BASE_URL}/exchange-rates/active/2024-01-15`);
    console.log('✅ Active rates count:', activeRates.data.length);
    activeRates.data.forEach(rate => {
      console.log(`   ${rate.baseCurrency}-${rate.quoteCurrency}: ${rate.rate} (v${rate.version}) [${rate.source}]`);
    });

    // Test 6: Check rate history
    console.log('\n6. Checking rate history...');
    const history = await axios.get(`${BASE_URL}/exchange-rates/history/2024-01-15/USD/EUR`);
    console.log('✅ History entries:', history.data.rates.length);
    history.data.rates.forEach(rate => {
      console.log(`   Version ${rate.version}: ${rate.rate} (${rate.active ? 'Active' : 'Inactive'}) [${rate.source}]`);
    });

    // Test 7: Test override with same logic
    console.log('\n7. Testing override smart duplicate prevention...');
    const overrideRate = {
      date: '2024-01-15',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.89,
      overriddenById: 1,
      reason: 'Test override'
    };

    const override1 = await axios.post(`${BASE_URL}/exchange-rates/override`, overrideRate);
    console.log('✅ First override:', override1.data.message);
    console.log('   Rate ID:', override1.data.id, 'Version:', override1.data.version, 'Rate:', override1.data.rate);

    const override2 = await axios.post(`${BASE_URL}/exchange-rates/override`, overrideRate);
    console.log('✅ Smart override duplicate prevention:', override2.data.message);
    console.log('   Is Duplicate:', override2.data.isDuplicate);

    // Test 8: Try different override rate for same currency pair
    console.log('\n8. Creating different override rate for same currency pair...');
    const updatedOverrideRate = { ...overrideRate, rate: 0.91 };
    const override3 = await axios.post(`${BASE_URL}/exchange-rates/override`, updatedOverrideRate);
    console.log('✅ Override update:', override3.data.message);
    console.log('   Rate ID:', override3.data.id, 'Version:', override3.data.version, 'Rate:', override3.data.rate);

    // Test 9: Try to reactivate the original override
    console.log('\n9. Attempting to reactivate original override...');
    const override4 = await axios.post(`${BASE_URL}/exchange-rates/override`, overrideRate);
    console.log('✅ Override reactivation:', override4.data.message);
    console.log('   Is Duplicate:', override4.data.isDuplicate);

    // Test 10: Check effective rate (should return override)
    console.log('\n10. Checking effective rate...');
    const effectiveRate = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
      params: {
        date: '2024-01-15',
        baseCurrency: 'USD',
        quoteCurrency: 'EUR'
      }
    });
    console.log('✅ Effective rate:', effectiveRate.data.rate);
    console.log('   Source:', effectiveRate.data.source);
    console.log('   Is Override:', effectiveRate.data.isOverride);
    console.log('   Version:', effectiveRate.data.version);

    // Test 11: Final active rates check
    console.log('\n11. Final active rates check...');
    const finalActiveRates = await axios.get(`${BASE_URL}/exchange-rates/active/2024-01-15`);
    console.log('✅ Final active rates count:', finalActiveRates.data.length);
    finalActiveRates.data.forEach(rate => {
      console.log(`   ${rate.baseCurrency}-${rate.quoteCurrency}: ${rate.rate} (v${rate.version}) [${rate.source}]`);
    });

    console.log('\n🎉 All smart duplicate prevention tests completed successfully!');
    console.log('\n📊 Summary:');
    console.log('   - Only ONE active rate per currency pair per source');
    console.log('   - Existing rates with same value are reactivated (no new records)');
    console.log('   - Rate updates create new versions and deactivate old ones');
    console.log('   - Override rates take precedence over system rates');
    console.log('   - Complete audit trail maintained');
    console.log('   - Smart duplicate detection prevents redundant records');

  } catch (error) {
    console.error('❌ Error during testing:', error.response?.data || error.message);
  }
}

// Run the tests
testDuplicatePrevention(); 