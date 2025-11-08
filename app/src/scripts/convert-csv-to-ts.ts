import fs from 'fs';
import path from 'path';

// Read the CSV file
const csvPath = 'c:\\Users\\Micha\\Favorites\\Downloads\\Forsythe_Value_Tier_Matrix___Full_Call_List.csv';
const csvContent = fs.readFileSync(csvPath, 'utf-8');

// Parse CSV content
const lines = csvContent.split('\n');
const headers = lines[0].split(',').map(h => h.replace(/"/g, ''));

const businesses = [];

for (let i = 1; i < lines.length; i++) {
  const line = lines[i].trim();
  if (!line) continue;
  
  // Simple CSV parsing (handles quoted fields)
  const fields = [];
  let currentField = '';
  let inQuotes = false;
  
  for (let j = 0; j < line.length; j++) {
    const char = line[j];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      fields.push(currentField.trim());
      currentField = '';
    } else {
      currentField += char;
    }
  }
  fields.push(currentField.trim());
  
  if (fields.length >= 11) {
    const business = {
      id: i.toString(),
      name: fields[0],
      location: fields[1],
      vertical: fields[2],
      phone: fields[3],
      tier: fields[4] as 'Core' | 'Pro' | 'Enterprise',
      priceRange: fields[5],
      hook: fields[6],
      offerHighlights: fields[7],
      kpis: fields[8],
      voicemail: fields[9],
      sms: fields[10]
    };
    
    businesses.push(business);
  }
}

// Generate TypeScript array
const tsContent = `// Generated from CSV data
const valueTierData: ValueTierBusiness[] = [
${businesses.map(business => `  {
    id: '${business.id}',
    name: '${business.name.replace(/'/g, "\\'")}',
    location: '${business.location.replace(/'/g, "\\'")}',
    vertical: '${business.vertical.replace(/'/g, "\\'")}',
    phone: '${business.phone}',
    tier: '${business.tier}',
    priceRange: '${business.priceRange}',
    hook: '${business.hook.replace(/'/g, "\\'")}',
    offerHighlights: '${business.offerHighlights.replace(/'/g, "\\'")}',
    kpis: '${business.kpis.replace(/'/g, "\\'")}',
    voicemail: '${business.voicemail.replace(/'/g, "\\'")}',
    sms: '${business.sms.replace(/'/g, "\\'")}'
  }`).join(',\n')}
];`;

// Write to file
fs.writeFileSync('../components/features/valueTierData.ts', tsContent);
console.log(`Generated TypeScript data for ${businesses.length} businesses`);
