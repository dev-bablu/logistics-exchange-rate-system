const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testEffectiveRateSimple() {
  console.log('🧪 Simple Effective Rate Test...\n');

  try {
    // Test 1: Get effective rate for USD-EUR without date (should work)
    console.log('1. Testing effective rate without date...');
    try {
      const response = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Effective rate found:', response.data);
    } catch (error) {
      console.error('❌ Error:', error.response?.data || error.message);
    }

    // Test 2: Get effective rate with the specific date of the active rate
    console.log('\n2. Testing effective rate with specific date (2024-01-25)...');
    try {
      const response = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          date: '2024-01-25',
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Effective rate with date found:', response.data);
    } catch (error) {
      console.error('❌ Error:', error.response?.data || error.message);
    }

    // Test 3: Check what rates exist for USD-EUR
    console.log('\n3. Checking all rates for USD-EUR...');
    try {
      const allRates = await axios.get(`${BASE_URL}/exchange-rates/all/2024-01-25`);
      const usdEurRates = allRates.data.filter(rate => 
        rate.baseCurrency === 'USD' && rate.quoteCurrency === 'EUR'
      );
      console.log('USD-EUR rates found:', usdEurRates.length);
      usdEurRates.forEach(rate => {
        console.log(`   ID: ${rate.id}, Date: ${rate.date}, Rate: ${rate.rate}, Active: ${rate.active}, Source: ${rate.source}, Version: ${rate.version}`);
      });
    } catch (error) {
      console.error('❌ Error getting all rates:', error.response?.data || error.message);
    }

    // Test 4: Check active rates for the date
    console.log('\n4. Checking active rates for 2024-01-25...');
    try {
      const activeRates = await axios.get(`${BASE_URL}/exchange-rates/active/2024-01-25`);
      console.log('Active rates found:', activeRates.data.length);
      activeRates.data.forEach(rate => {
        console.log(`   ${rate.baseCurrency}-${rate.quoteCurrency}: ${rate.rate}, Active: ${rate.active}, Source: ${rate.source}`);
      });
    } catch (error) {
      console.error('❌ Error getting active rates:', error.response?.data || error.message);
    }

  } catch (error) {
    console.error('❌ Error during testing:', error.response?.data || error.message);
  }
}

// Run the test
testEffectiveRateSimple(); 