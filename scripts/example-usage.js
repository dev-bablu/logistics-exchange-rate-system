/**
 * Example Usage Script for Exchange Rate Management System
 * This script demonstrates the complete workflow from creating exchange rates
 * to generating FX reports.
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

// Helper function to make API calls
async function apiCall(method, endpoint, data = null) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error(`API Error (${method} ${endpoint}):`, error.response?.data || error.message);
    throw error;
  }
}

async function runExample() {
  console.log('🚀 Starting Exchange Rate Management System Example\n');

  try {
    // Step 1: Create System Exchange Rates
    console.log('📊 Step 1: Creating System Exchange Rates');
    
    await apiCall('POST', '/exchange-rates/system', {
      date: '2025-08-01',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.9100,
      source: 'system'
    });

    await apiCall('POST', '/exchange-rates/system', {
      date: '2025-08-01',
      baseCurrency: 'USD',
      quoteCurrency: 'CAD',
      rate: 1.3600,
      source: 'system'
    });

    await apiCall('POST', '/exchange-rates/system', {
      date: '2025-08-20',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.9200,
      source: 'system'
    });

    await apiCall('POST', '/exchange-rates/system', {
      date: '2025-08-20',
      baseCurrency: 'USD',
      quoteCurrency: 'CAD',
      rate: 1.38739,
      source: 'system'
    });

    await apiCall('POST', '/exchange-rates/system', {
      date: '2025-08-25',
      baseCurrency: 'USD',
      quoteCurrency: 'CAD',
      rate: 1.3400,
      source: 'system'
    });

    console.log('✅ System exchange rates created successfully\n');

    // Step 2: Create Rate Overrides
    console.log('🔄 Step 2: Creating Rate Overrides');
    
    await apiCall('POST', '/exchange-rates/override', {
      date: '2025-08-20',
      baseCurrency: 'USD',
      quoteCurrency: 'EUR',
      rate: 0.9200,
      overriddenById: 1,
      reason: 'Bank confirmation'
    });

    await apiCall('POST', '/exchange-rates/override', {
      date: '2025-08-25',
      baseCurrency: 'USD',
      quoteCurrency: 'CAD',
      rate: 1.3400,
      overriddenById: 1,
      reason: 'Settlement slip'
    });

    console.log('✅ Rate overrides created successfully\n');

    // Step 3: Create Receipts
    console.log('🧾 Step 3: Creating Receipts');
    
    const receipt1 = await apiCall('POST', '/receipts', {
      receiptId: 'R1',
      date: '2025-08-01',
      currency: 'EUR',
      amount: 1000.00
    });

    const receipt2 = await apiCall('POST', '/receipts', {
      receiptId: 'R2',
      date: '2025-08-05',
      currency: 'CAD',
      amount: 2000.00
    });

    console.log('✅ Receipts created successfully');
    console.log('Receipt R1:', JSON.stringify(receipt1, null, 2));
    console.log('Receipt R2:', JSON.stringify(receipt2, null, 2));
    console.log();

    // Step 4: Create Payments
    console.log('💳 Step 4: Creating Payments');
    
    const payment1 = await apiCall('POST', '/payments', {
      paymentId: 'P1',
      receiptId: 'R1',
      date: '2025-08-20',
      currency: 'EUR',
      amount: 1000.00
    });

    const payment2 = await apiCall('POST', '/payments', {
      paymentId: 'P2',
      receiptId: 'R2',
      date: '2025-08-20',
      currency: 'CAD',
      amount: 1500.00
    });

    const payment3 = await apiCall('POST', '/payments', {
      paymentId: 'P3',
      receiptId: 'R2',
      date: '2025-08-25',
      currency: 'CAD',
      amount: 500.00
    });

    console.log('✅ Payments created successfully');
    console.log('Payment P1:', JSON.stringify(payment1, null, 2));
    console.log('Payment P2:', JSON.stringify(payment2, null, 2));
    console.log('Payment P3:', JSON.stringify(payment3, null, 2));
    console.log();

    // Step 5: Generate Reports
    console.log('📈 Step 5: Generating Reports');
    
    const fxReport = await apiCall('GET', '/reports/fx');
    const receiptReport = await apiCall('GET', '/reports/receipts');
    const paymentReport = await apiCall('GET', '/reports/payments');

    console.log('✅ Reports generated successfully');
    console.log('\n📊 FX Gain/Loss Report:');
    console.log(JSON.stringify(fxReport, null, 2));
    
    console.log('\n🧾 Receipt Report:');
    console.log(JSON.stringify(receiptReport, null, 2));
    
    console.log('\n💳 Payment Report:');
    console.log(JSON.stringify(paymentReport, null, 2));

    // Step 6: Demonstrate Rate History
    console.log('\n📚 Step 6: Exchange Rate History');
    
    const eurHistory = await apiCall('GET', '/exchange-rates/history/2025-08-20/USD/EUR');
    const cadHistory = await apiCall('GET', '/exchange-rates/history/2025-08-25/USD/CAD');

    console.log('✅ Rate history retrieved successfully');
    console.log('\nEUR Rate History (2025-08-20):');
    console.log(JSON.stringify(eurHistory, null, 2));
    
    console.log('\nCAD Rate History (2025-08-25):');
    console.log(JSON.stringify(cadHistory, null, 2));

    console.log('\n🎉 Example completed successfully!');
    console.log('\n📋 Summary:');
    console.log('- Created 5 system exchange rates');
    console.log('- Created 2 rate overrides');
    console.log('- Created 2 receipts (EUR 1,000 and CAD 2,000)');
    console.log('- Created 3 payments with different rates');
    console.log('- Generated comprehensive FX reports');
    console.log('- Total FX Loss: $' + fxReport.totals.fxTotal);

  } catch (error) {
    console.error('❌ Example failed:', error.message);
  }
}

// Run the example
if (require.main === module) {
  runExample();
}

module.exports = { runExample }; 