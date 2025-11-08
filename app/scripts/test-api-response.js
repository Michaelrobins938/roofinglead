#!/usr/bin/env node

/**
 * Test script to check API response and data structure
 */

async function testAPI() {
  try {
    console.log('🔍 Testing API response...\n');
    
    const response = await fetch('http://localhost:3000/api/accounts');
    const data = await response.json();
    
    console.log('📊 API Response Status:', response.status);
    console.log('📊 API Response Success:', data.success);
    console.log('📊 Total Accounts:', data.data?.length || 0);
    
    if (data.data && data.data.length > 0) {
      console.log('\n📋 Sample Account Structure:');
      const sample = data.data[0];
      console.log('ID:', sample.id);
      console.log('Name:', sample.name);
      console.log('Phone:', sample.phone);
      console.log('City:', sample.city);
      console.log('Priority Tier:', sample.priorityTier);
      console.log('Status:', sample.status);
      console.log('Vertical:', sample.vertical);
      
      console.log('\n🔍 Priority Tier Distribution:');
      const tierCounts = {};
      data.data.forEach(account => {
        const tier = account.priorityTier || 'No Tier';
        tierCounts[tier] = (tierCounts[tier] || 0) + 1;
      });
      
      Object.entries(tierCounts).forEach(([tier, count]) => {
        console.log(`${tier}: ${count} accounts`);
      });
      
      console.log('\n🔍 Status Distribution:');
      const statusCounts = {};
      data.data.forEach(account => {
        const status = account.status || 'No Status';
        statusCounts[status] = (statusCounts[status] || 0) + 1;
      });
      
      Object.entries(statusCounts).forEach(([status, count]) => {
        console.log(`${status}: ${count} accounts`);
      });
      
    } else {
      console.log('❌ No accounts found in API response');
    }
    
  } catch (error) {
    console.error('❌ Error testing API:', error.message);
  }
}

testAPI();

