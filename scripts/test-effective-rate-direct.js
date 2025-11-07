const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testEffectiveRateDirect() {
  console.log('🔍 Direct Effective Rate Test...\n');

  try {
    // Step 1: Create a rate with source 'system' explicitly
    console.log('1. Creating rate with source "system"...');
    const systemRate = {
      date: '2024-01-30',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.88,
      source: 'system'
    };

    try {
      const response = await axios.post(`${BASE_URL}/exchange-rates/system`, systemRate);
      console.log('✅ System rate created:', response.data);
      console.log('   Active:', response.data.active);
      console.log('   Source:', response.data.source);
    } catch (error) {
      console.error('❌ Error creating system rate:', error.response?.data || error.message);
    }

    // Step 2: Test effective rate immediately
    console.log('\n2. Testing effective rate immediately...');
    try {
      const effectiveRate = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Effective rate found:', effectiveRate.data);
    } catch (error) {
      console.error('❌ Error getting effective rate:', error.response?.data || error.message);
    }

    // Step 3: Check all rates for USD-EUR
    console.log('\n3. Checking all rates for USD-EUR...');
    try {
      const allRates = await axios.get(`${BASE_URL}/exchange-rates/all/2024-01-30`);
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

    // Step 4: Check active rates
    console.log('\n4. Checking active rates...');
    try {
      const activeRates = await axios.get(`${BASE_URL}/exchange-rates/active/2024-01-30`);
      console.log('Active rates found:', activeRates.data.length);
      activeRates.data.forEach(rate => {
        console.log(`   ${rate.baseCurrency}-${rate.quoteCurrency}: ${rate.rate}, Active: ${rate.active}, Source: ${rate.source}`);
      });
    } catch (error) {
      console.error('❌ Error getting active rates:', error.response?.data || error.message);
    }

    // Step 5: Try a different approach - create rate without source (should default to 'system')
    console.log('\n5. Creating rate without source (should default to "system")...');
    const defaultRate = {
      date: '2024-01-31',
      baseCurrency: 'USD',
      quoteCurrency: 'GBP',
      rate: 0.79
    };

    try {
      const response = await axios.post(`${BASE_URL}/exchange-rates/system`, defaultRate);
      console.log('✅ Default rate created:', response.data);
      console.log('   Active:', response.data.active);
      console.log('   Source:', response.data.source);
    } catch (error) {
      console.error('❌ Error creating default rate:', error.response?.data || error.message);
    }

    // Step 6: Test effective rate for GBP
    console.log('\n6. Testing effective rate for GBP...');
    try {
      const effectiveRate = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'GBP'
        }
      });
      console.log('✅ Effective rate for GBP found:', effectiveRate.data);
    } catch (error) {
      console.error('❌ Error getting effective rate for GBP:', error.response?.data || error.message);
    }

  } catch (error) {
    console.error('❌ Error during direct testing:', error.response?.data || error.message);
  }
}

// Run the direct test
testEffectiveRateDirect(); 