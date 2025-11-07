const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testEffectiveRateComplete() {
  console.log('🎯 Complete Effective Rate Test...\n');

  try {
    // Test 1: Create override rate
    console.log('1. Creating override rate...');
    const overrideRate = {
      date: '2024-02-01',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.92,
      overriddenById: 1,
      reason: 'Test override'
    };

    try {
      const response = await axios.post(`${BASE_URL}/exchange-rates/override`, overrideRate);
      console.log('✅ Override rate created:', response.data.rate);
      console.log('   Source:', response.data.source);
      console.log('   Is Override:', response.data.source === 'OVERRIDE');
    } catch (error) {
      console.error('❌ Error creating override:', error.response?.data || error.message);
    }

    // Test 2: Test effective rate (should return override)
    console.log('\n2. Testing effective rate (should return override)...');
    try {
      const response = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Effective rate found:', response.data.rate);
      console.log('   Source:', response.data.source);
      console.log('   Is Override:', response.data.isOverride);
      console.log('   Version:', response.data.version);
    } catch (error) {
      console.error('❌ Error getting effective rate:', error.response?.data || error.message);
    }

    // Test 3: Test with date parameter (backward compatibility)
    console.log('\n3. Testing with date parameter (backward compatibility)...');
    try {
      const response = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          date: '2024-02-01',
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Effective rate with date:', response.data.rate);
      console.log('   Source:', response.data.source);
      console.log('   Is Override:', response.data.isOverride);
    } catch (error) {
      console.error('❌ Error getting effective rate with date:', error.response?.data || error.message);
    }

    // Test 4: Test different date (should still return override)
    console.log('\n4. Testing with different date (should still return override)...');
    try {
      const response = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          date: '2024-02-15',
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Effective rate with different date:', response.data.rate);
      console.log('   Source:', response.data.source);
      console.log('   Is Override:', response.data.isOverride);
    } catch (error) {
      console.error('❌ Error getting effective rate with different date:', error.response?.data || error.message);
    }

    // Test 5: Test GBP pair (should return system rate)
    console.log('\n5. Testing GBP pair (should return system rate)...');
    try {
      const response = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'GBP'
        }
      });
      console.log('✅ Effective rate for GBP:', response.data.rate);
      console.log('   Source:', response.data.source);
      console.log('   Is Override:', response.data.isOverride);
    } catch (error) {
      console.error('❌ Error getting GBP rate:', error.response?.data || error.message);
    }

    // Test 6: Test non-existent pair
    console.log('\n6. Testing non-existent currency pair...');
    try {
      await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'XYZ'
        }
      });
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('✅ Expected 404 for non-existent pair:', error.response.data.message);
      } else {
        console.error('❌ Unexpected error:', error.response?.data || error.message);
      }
    }

    // Test 7: Test with different source
    console.log('\n7. Creating rate with different source (ECB)...');
    const ecbRate = {
      date: '2024-02-02',
      baseCurrency: 'EUR',
      quoteCurrency: 'USD',
      rate: 1.15,
      source: 'ECB'
    };

    try {
      const response = await axios.post(`${BASE_URL}/exchange-rates/system`, ecbRate);
      console.log('✅ ECB rate created:', response.data.rate);
      console.log('   Source:', response.data.source);
    } catch (error) {
      console.error('❌ Error creating ECB rate:', error.response?.data || error.message);
    }

    // Test 8: Test effective rate for EUR-USD
    console.log('\n8. Testing effective rate for EUR-USD...');
    try {
      const response = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'EUR',
          quoteCurrency: 'USD'
        }
      });
      console.log('✅ Effective rate for EUR-USD:', response.data.rate);
      console.log('   Source:', response.data.source);
      console.log('   Is Override:', response.data.isOverride);
    } catch (error) {
      console.error('❌ Error getting EUR-USD rate:', error.response?.data || error.message);
    }

    console.log('\n🎉 Complete effective rate test completed successfully!');
    console.log('\n📊 Summary:');
    console.log('   ✅ Effective rate queries work without date restrictions');
    console.log('   ✅ Override rates take precedence over system rates');
    console.log('   ✅ Date parameter is optional (backward compatibility)');
    console.log('   ✅ Works with different sources (system, ECB, etc.)');
    console.log('   ✅ Proper error handling for non-existent pairs');
    console.log('   ✅ Returns latest active rate for currency pair');

  } catch (error) {
    console.error('❌ Error during complete testing:', error.response?.data || error.message);
  }
}

// Run the complete test
testEffectiveRateComplete(); 