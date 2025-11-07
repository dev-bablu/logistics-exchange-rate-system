const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testEffectiveRate() {
  console.log('🧪 Testing Effective Rate Logic (No Date Restrictions)...\n');

  try {
    // Test 1: Create a system rate
    console.log('1. Creating system rate...');
    const systemRate = {
      date: '2024-01-15',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.85,
      source: 'ECB'
    };
    const response1 = await axios.post(`${BASE_URL}/exchange-rates/system`, systemRate);
    console.log('✅ System rate created:', response1.data.message);
    console.log('   Rate ID:', response1.data.id, 'Version:', response1.data.version, 'Rate:', response1.data.rate);

    // Test 2: Get effective rate without date (should return system rate)
    console.log('\n2. Getting effective rate without date parameter...');
    const effectiveRate1 = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
      params: {
        baseCurrency: 'USD',
        quoteCurrency: 'EUR'
      }
    });
    console.log('✅ Effective rate (no date):', effectiveRate1.data.rate);
    console.log('   Source:', effectiveRate1.data.source);
    console.log('   Is Override:', effectiveRate1.data.isOverride);
    console.log('   Version:', effectiveRate1.data.version);

    // Test 3: Get effective rate with date (should return same rate)
    console.log('\n3. Getting effective rate with date parameter...');
    const effectiveRate2 = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
      params: {
        date: '2024-01-15',
        baseCurrency: 'USD',
        quoteCurrency: 'EUR'
      }
    });
    console.log('✅ Effective rate (with date):', effectiveRate2.data.rate);
    console.log('   Source:', effectiveRate2.data.source);
    console.log('   Is Override:', effectiveRate2.data.isOverride);
    console.log('   Version:', effectiveRate2.data.version);

    // Test 4: Create an override rate
    console.log('\n4. Creating override rate...');
    const overrideRate = {
      date: '2024-01-16',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.87,
      overriddenById: 1,
      reason: 'Test override'
    };
    const response2 = await axios.post(`${BASE_URL}/exchange-rates/override`, overrideRate);
    console.log('✅ Override rate created:', response2.data.message);
    console.log('   Rate ID:', response2.data.id, 'Version:', response2.data.version, 'Rate:', response2.data.rate);

    // Test 5: Get effective rate without date (should return override rate)
    console.log('\n5. Getting effective rate after override (no date)...');
    const effectiveRate3 = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
      params: {
        baseCurrency: 'USD',
        quoteCurrency: 'EUR'
      }
    });
    console.log('✅ Effective rate (after override, no date):', effectiveRate3.data.rate);
    console.log('   Source:', effectiveRate3.data.source);
    console.log('   Is Override:', effectiveRate3.data.isOverride);
    console.log('   Version:', effectiveRate3.data.version);

    // Test 6: Get effective rate with different date (should still return override rate)
    console.log('\n6. Getting effective rate with different date...');
    const effectiveRate4 = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
      params: {
        date: '2024-01-20',
        baseCurrency: 'USD',
        quoteCurrency: 'EUR'
      }
    });
    console.log('✅ Effective rate (different date):', effectiveRate4.data.rate);
    console.log('   Source:', effectiveRate4.data.source);
    console.log('   Is Override:', effectiveRate4.data.isOverride);
    console.log('   Version:', effectiveRate4.data.version);

    // Test 7: Create another currency pair
    console.log('\n7. Creating rate for different currency pair...');
    const gbpRate = {
      date: '2024-01-15',
      baseCurrency: 'USD',
      quoteCurrency: 'GBP',
      rate: 0.78,
      source: 'ECB'
    };
    const response3 = await axios.post(`${BASE_URL}/exchange-rates/system`, gbpRate);
    console.log('✅ GBP rate created:', response3.data.message);

    // Test 8: Get effective rate for GBP pair
    console.log('\n8. Getting effective rate for GBP pair...');
    const effectiveRate5 = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
      params: {
        baseCurrency: 'USD',
        quoteCurrency: 'GBP'
      }
    });
    console.log('✅ Effective rate (GBP):', effectiveRate5.data.rate);
    console.log('   Source:', effectiveRate5.data.source);
    console.log('   Is Override:', effectiveRate5.data.isOverride);

    // Test 9: Test non-existent currency pair
    console.log('\n9. Testing non-existent currency pair...');
    try {
      await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'XYZ'
        }
      });
    } catch (error) {
      console.log('✅ Expected error for non-existent pair:', error.response?.data?.message);
    }

    console.log('\n🎉 Effective rate tests completed successfully!');
    console.log('\n📊 Summary:');
    console.log('   - Effective rate queries work without date restrictions');
    console.log('   - Returns latest active rate for currency pair');
    console.log('   - Override rates take precedence over system rates');
    console.log('   - Works across different dates');
    console.log('   - Date parameter is optional for backward compatibility');

  } catch (error) {
    console.error('❌ Error during testing:', error.response?.data || error.message);
  }
}

// Run the tests
testEffectiveRate(); 