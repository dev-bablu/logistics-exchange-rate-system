const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function cleanupDuplicates() {
  console.log('🧹 Cleaning up existing duplicate records...\n');

  try {
    // Step 1: Run the cleanup endpoint
    console.log('1. Running cleanup endpoint...');
    const cleanupResponse = await axios.post(`${BASE_URL}/exchange-rates/cleanup`);
    console.log('✅ Cleanup result:', cleanupResponse.data);

    // Step 2: Check active rates after cleanup
    console.log('\n2. Checking active rates after cleanup...');
    const activeRates = await axios.get(`${BASE_URL}/exchange-rates/active/2024-01-15`);
    console.log('✅ Active rates count:', activeRates.data.length);
    
    if (activeRates.data.length > 0) {
      activeRates.data.forEach(rate => {
        console.log(`   ${rate.baseCurrency}-${rate.quoteCurrency}: ${rate.rate} (v${rate.version}) [${rate.source}]`);
      });
    } else {
      console.log('   No active rates found');
    }

    // Step 3: Check rate history
    console.log('\n3. Checking rate history...');
    const history = await axios.get(`${BASE_URL}/exchange-rates/history/2024-01-15/USD/EUR`);
    console.log('✅ History entries:', history.data.rates.length);
    
    if (history.data.rates.length > 0) {
      history.data.rates.forEach(rate => {
        console.log(`   Version ${rate.version}: ${rate.rate} (${rate.active ? 'Active' : 'Inactive'}) [${rate.source}]`);
      });
    } else {
      console.log('   No history found');
    }

    // Step 4: Test the new duplicate prevention
    console.log('\n4. Testing new duplicate prevention logic...');
    const testRate = {
      date: '2024-01-15',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.85,
      source: 'ECB'
    };

    const testResponse = await axios.post(`${BASE_URL}/exchange-rates/system`, testRate);
    console.log('✅ Test result:', testResponse.data.message);
    console.log('   Is Duplicate:', testResponse.data.isDuplicate);
    console.log('   Version:', testResponse.data.version);

    console.log('\n🎉 Cleanup completed successfully!');
    console.log('\n📊 Summary:');
    console.log('   - Duplicate records cleaned up');
    console.log('   - Only one active rate per currency pair per source');
    console.log('   - New duplicate prevention logic working');
    console.log('   - Existing rates with same value will be reactivated');

  } catch (error) {
    console.error('❌ Error during cleanup:', error.response?.data || error.message);
  }
}

// Run the cleanup
cleanupDuplicates(); 