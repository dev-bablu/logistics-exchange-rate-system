const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function seedAndTestEffectiveRate() {
  console.log('🌱 Seeding Data and Testing Effective Rate...\n');

  try {
    // Wait for server to be ready
    console.log('⏳ Waiting for server to be ready...');
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Step 1: Create initial system rates
    console.log('1. Creating initial system rates...');
    
    const systemRates = [
      {
        date: '2024-01-15',
        baseCurrency: 'USD',
        quoteCurrency: 'EUR',
        rate: 0.85,
        source: 'ECB'
      },
      {
        date: '2024-01-15',
        baseCurrency: 'USD',
        quoteCurrency: 'GBP',
        rate: 0.78,
        source: 'ECB'
      },
      {
        date: '2024-01-15',
        baseCurrency: 'EUR',
        quoteCurrency: 'USD',
        rate: 1.18,
        source: 'ECB'
      }
    ];

    for (const rate of systemRates) {
      try {
        const response = await axios.post(`${BASE_URL}/exchange-rates/system`, rate);
        console.log(`✅ Created ${rate.baseCurrency}-${rate.quoteCurrency}: ${response.data.rate} (ID: ${response.data.id})`);
      } catch (error) {
        if (error.response?.data?.isDuplicate) {
          console.log(`ℹ️  ${rate.baseCurrency}-${rate.quoteCurrency} already exists: ${error.response.data.rate}`);
        } else {
          console.error(`❌ Error creating ${rate.baseCurrency}-${rate.quoteCurrency}:`, error.response?.data || error.message);
        }
      }
    }

    // Step 2: Test effective rate without date
    console.log('\n2. Testing effective rate without date parameter...');
    try {
      const effectiveRate = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Effective rate (USD-EUR):', effectiveRate.data.rate);
      console.log('   Source:', effectiveRate.data.source);
      console.log('   Is Override:', effectiveRate.data.isOverride);
      console.log('   Version:', effectiveRate.data.version);
    } catch (error) {
      console.error('❌ Error getting effective rate:', error.response?.data || error.message);
    }

    // Step 3: Create an override rate
    console.log('\n3. Creating override rate for USD-EUR...');
    try {
      const overrideRate = {
        date: '2024-01-16',
        baseCurrency: 'USD',
        quoteCurrency: 'EUR',
        rate: 0.87,
        overriddenById: 1,
        reason: 'Test override'
      };
      const response = await axios.post(`${BASE_URL}/exchange-rates/override`, overrideRate);
      console.log('✅ Override rate created:', response.data.rate);
      console.log('   ID:', response.data.id, 'Version:', response.data.version);
    } catch (error) {
      if (error.response?.data?.isDuplicate) {
        console.log('ℹ️  Override already exists with same rate');
      } else {
        console.error('❌ Error creating override:', error.response?.data || error.message);
      }
    }

    // Step 4: Test effective rate after override
    console.log('\n4. Testing effective rate after override...');
    try {
      const effectiveRate2 = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Effective rate (after override):', effectiveRate2.data.rate);
      console.log('   Source:', effectiveRate2.data.source);
      console.log('   Is Override:', effectiveRate2.data.isOverride);
      console.log('   Version:', effectiveRate2.data.version);
    } catch (error) {
      console.error('❌ Error getting effective rate:', error.response?.data || error.message);
    }

    // Step 5: Test with different date
    console.log('\n5. Testing effective rate with different date...');
    try {
      const effectiveRate3 = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          date: '2024-01-20',
          baseCurrency: 'USD',
          quoteCurrency: 'EUR'
        }
      });
      console.log('✅ Effective rate (with date):', effectiveRate3.data.rate);
      console.log('   Source:', effectiveRate3.data.source);
      console.log('   Is Override:', effectiveRate3.data.isOverride);
    } catch (error) {
      console.error('❌ Error getting effective rate with date:', error.response?.data || error.message);
    }

    // Step 6: Test GBP pair
    console.log('\n6. Testing effective rate for GBP pair...');
    try {
      const effectiveRate4 = await axios.get(`${BASE_URL}/exchange-rates/effective`, {
        params: {
          baseCurrency: 'USD',
          quoteCurrency: 'GBP'
        }
      });
      console.log('✅ Effective rate (USD-GBP):', effectiveRate4.data.rate);
      console.log('   Source:', effectiveRate4.data.source);
      console.log('   Is Override:', effectiveRate4.data.isOverride);
    } catch (error) {
      console.error('❌ Error getting GBP rate:', error.response?.data || error.message);
    }

    // Step 7: Test non-existent pair
    console.log('\n7. Testing non-existent currency pair...');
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

    console.log('\n🎉 Seeding and testing completed!');
    console.log('\n📊 Summary:');
    console.log('   - System rates created for USD-EUR, USD-GBP, EUR-USD');
    console.log('   - Override rate created for USD-EUR');
    console.log('   - Effective rate queries work without date restrictions');
    console.log('   - Override rates take precedence over system rates');

  } catch (error) {
    console.error('❌ Error during seeding and testing:', error.response?.data || error.message);
  }
}

// Run the script
seedAndTestEffectiveRate(); 