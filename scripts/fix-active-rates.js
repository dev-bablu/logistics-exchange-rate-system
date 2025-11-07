const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function fixActiveRates() {
  console.log('🔧 Fixing Active Rates in Database...\n');

  try {
    // Step 1: Check current state
    console.log('1. Checking current rates...');
    const allRates = await axios.get(`${BASE_URL}/exchange-rates/all/2024-01-15`);
    console.log('Current rates:', allRates.data.length, 'records');
    
    // Group by currency pair and find the latest version for each
    const rateGroups = {};
    allRates.data.forEach(rate => {
      const key = `${rate.baseCurrency}-${rate.quoteCurrency}-${rate.source}`;
      if (!rateGroups[key] || rateGroups[key].version < rate.version) {
        rateGroups[key] = rate;
      }
    });

    console.log('\nLatest versions by currency pair:');
    Object.values(rateGroups).forEach(rate => {
      console.log(`   ${rate.baseCurrency}-${rate.quoteCurrency} (${rate.source}): Version ${rate.version}, Active: ${rate.active}`);
    });

    // Step 2: Create a new rate to trigger the active logic
    console.log('\n2. Creating a new rate to test active logic...');
    const testRate = {
      date: '2024-01-25',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.95,
      source: 'ECB'
    };

    try {
      const response = await axios.post(`${BASE_URL}/exchange-rates/system`, testRate);
      console.log('✅ New rate created:', response.data);
      console.log('   Active status:', response.data.active);
    } catch (error) {
      console.error('❌ Error creating test rate:', error.response?.data || error.message);
    }

    // Step 3: Check if the new rate is active
    console.log('\n3. Checking if new rate is active...');
    try {
      const effectiveRate = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Effective rate found:', effectiveRate.data);
    } catch (error) {
      console.error('❌ Still no effective rate:', error.response?.data || error.message);
    }

    // Step 4: Try to manually update existing rates to be active
    console.log('\n4. Manually updating existing rates to be active...');
    for (const rate of Object.values(rateGroups)) {
      try {
        // Create a new version with active: true
        const updateRate = {
          date: rate.date,
          baseCurrency: rate.baseCurrency,
          quoteCurrency: rate.quoteCurrency,
          rate: rate.rate,
          source: rate.source
        };
        
        const response = await axios.post(`${BASE_URL}/exchange-rates/system`, updateRate);
        console.log(`✅ Updated ${rate.baseCurrency}-${rate.quoteCurrency}:`, response.data.active);
      } catch (error) {
        if (error.response?.data?.isDuplicate) {
          console.log(`ℹ️  ${rate.baseCurrency}-${rate.quoteCurrency} already exists with same rate`);
        } else {
          console.error(`❌ Error updating ${rate.baseCurrency}-${rate.quoteCurrency}:`, error.response?.data || error.message);
        }
      }
    }

    // Step 5: Test effective rate again
    console.log('\n5. Testing effective rate after updates...');
    try {
      const effectiveRate = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Effective rate found:', effectiveRate.data);
    } catch (error) {
      console.error('❌ Still no effective rate:', error.response?.data || error.message);
    }

    // Step 6: Check all rates again
    console.log('\n6. Checking all rates after updates...');
    const updatedRates = await axios.get(`${BASE_URL}/exchange-rates/all/2024-01-15`);
    console.log('Updated rates:', updatedRates.data.length, 'records');
    updatedRates.data.forEach(rate => {
      console.log(`   ID: ${rate.id}, ${rate.baseCurrency}-${rate.quoteCurrency}: ${rate.rate}, Active: ${rate.active}, Source: ${rate.source}, Version: ${rate.version}`);
    });

  } catch (error) {
    console.error('❌ Error during fix:', error.response?.data || error.message);
  }
}

// Run the fix script
fixActiveRates(); 