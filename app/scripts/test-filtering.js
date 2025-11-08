#!/usr/bin/env node

/**
 * Test script to verify the filtering logic works correctly
 */

// Simulate the filtering logic from the call-queue page
function testFiltering() {
  console.log('🧪 Testing Priority Tier Filtering Logic\n');
  
  // Sample accounts with different priority tier formats
  const accounts = [
    { id: '1', name: 'Account 1', priorityTier: 'A+' },
    { id: '2', name: 'Account 2', priorityTier: '5' },
    { id: '3', name: 'Account 3', priorityTier: 'A' },
    { id: '4', name: 'Account 4', priorityTier: '4' },
    { id: '5', name: 'Account 5', priorityTier: 'B+' },
    { id: '6', name: 'Account 6', priorityTier: '3' },
    { id: '7', name: 'Account 7', priorityTier: 'B' },
    { id: '8', name: 'Account 8', priorityTier: '2' },
    { id: '9', name: 'Account 9', priorityTier: 'C' },
    { id: '10', name: 'Account 10', priorityTier: '1' },
    { id: '11', name: 'Account 11', priorityTier: null },
    { id: '12', name: 'Account 12', priorityTier: undefined }
  ];
  
  // Updated filtering logic
  function filterAccounts(accounts, filter) {
    return accounts.filter(account => {
      if (filter === 'all') return true;
      
      // Handle different priority tier formats
      const tier = account.priorityTier?.toString().toUpperCase();
      const filterUpper = filter.toUpperCase();
      
      // Map numeric tiers to letter tiers
      if (tier === '5' || tier === 'A+') return filterUpper === 'A+';
      if (tier === '4' || tier === 'A') return filterUpper === 'A';
      if (tier === '3' || tier === 'B+') return filterUpper === 'B+';
      if (tier === '2' || tier === 'B') return filterUpper === 'B';
      if (tier === '1' || tier === 'C') return filterUpper === 'C';
      
      // Direct string match
      return tier === filterUpper;
    });
  }
  
  // Test different filters
  const filters = ['all', 'A+', 'A', 'B+', 'B', 'C'];
  
  filters.forEach(filter => {
    const filtered = filterAccounts(accounts, filter);
    console.log(`Filter "${filter}": ${filtered.length} accounts`);
    filtered.forEach(account => {
      console.log(`  - ${account.name} (${account.priorityTier})`);
    });
    console.log('');
  });
  
  console.log('✅ Filtering logic test complete!');
}

testFiltering();
