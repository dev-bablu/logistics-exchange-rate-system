const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function debugEffectiveRate() {
  console.log('🔍 Debugging Effective Rate Issue...\n');

  try {
    // Step 1: Check all rates in the database
    console.log('1. Checking all rates in database...');
    try {
      const allRates = await axios.get(`${BASE_URL}/exchange-rates/all/2024-01-15`);
      console.log('✅ All rates for 2024-01-15:', allRates.data.length, 'records');
      allRates.data.forEach(rate => {
        console.log(`   ID: ${rate.id}, ${rate.baseCurrency}-${rate.quoteCurrency}: ${rate.rate}, Active: ${rate.active}, Source: ${rate.source}, Version: ${rate.version}`);
      });
    } catch (error) {
      console.error('❌ Error getting all rates:', error.response?.data || error.message);
    }

    // Step 2: Check active rates
    console.log('\n2. Checking active rates...');
    try {
      const activeRates = await axios.get(`${BASE_URL}/exchange-rates/active/2024-01-15`);
      console.log('✅ Active rates for 2024-01-15:', activeRates.data.length, 'records');
      activeRates.data.forEach(rate => {
        console.log(`   ${rate.baseCurrency}-${rate.quoteCurrency}: ${rate.rate}, Source: ${rate.source}, Version: ${rate.version}`);
      });
    } catch (error) {
      console.error('❌ Error getting active rates:', error.response?.data || error.message);
    }

    // Step 3: Try to get effective rate with specific date
    console.log('\n3. Testing effective rate with specific date...');
    try {
      const effectiveRate = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          date: '2024-01-15',
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Effective rate (with date):', effectiveRate.data);
    } catch (error) {
      console.error('❌ Error getting effective rate with date:', error.response?.data || error.message);
    }

    // Step 4: Check if there are any rates without date restriction
    console.log('\n4. Checking if rates exist for USD-EUR pair...');
    try {
      // Try to get any rate for USD-EUR
      const anyRate = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Found rate for USD-EUR:', anyRate.data);
    } catch (error) {
      console.error('❌ No rate found for USD-EUR:', error.response?.data || error.message);
    }

    // Step 5: Check admin stats
    console.log('\n5. Checking admin stats...');
    try {
      const stats = await axios.get(`${BASE_URL}/admin/stats`);
      console.log('✅ Admin stats:', stats.data);
    } catch (error) {
      console.error('❌ Error getting admin stats:', error.response?.data || error.message);
    }

    // Step 6: Try to create a new rate and immediately query it
    console.log('\n6. Creating new rate and immediately querying...');
    try {
      const newRate = {
        date: '2024-01-20',
        baseCurrency: 'USD',
        quoteCurrency: 'EUR',
        rate: 0.90,
        source: 'ECB'
      };
      const createResponse = await axios.post(`${BASE_URL}/exchange-rates/system`, newRate);
      console.log('✅ Created new rate:', createResponse.data);
      
      // Immediately query it
      const queryResponse = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Immediately queried rate:', queryResponse.data);
    } catch (error) {
      console.error('❌ Error in create and query test:', error.response?.data || error.message);
    }

  } catch (error) {
    console.error('❌ Error during debugging:', error.response?.data || error.message);
  }
}

// Run the debug script
debugEffectiveRate(); 