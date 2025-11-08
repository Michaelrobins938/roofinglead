import { QueryDetectionResult } from '../types/research';

// Query detection patterns
const BUSINESS_PATTERNS = [
  // Business name + location patterns
  /\b(is|would|analyze|research|what do you think of|evaluate|assess)\s+(.*?)\s+(?:in|at|near|from|around)\s+(.*?)(?:\s|$|\?)/i,
  // Just business name patterns
  /\b(is|would|analyze|research|what do you think of|evaluate|assess)\s+(.*?)(?:\s|$|\?)/i,
  // "research [business name]"
  /\b(research|analyze|look up|evaluate|assess)\s+(.*?)(?:\s|$|\?)/i,
  // Company name patterns
  /\b[A-Z][a-z]+ [A-Z][a-z]+ (?:Inc|LLC|Corp|Company|Group|Firm|Practice|Studio|Associates|Labs|Ltd|Co)\b/,
  /\b[A-Z][a-z]+ [A-Z][a-z]+ (?:Dental|Medical|Law|Auto|Roofing|HVAC|Plumbing|Dentistry|Legal|Law|Chiropractic|Physical Therapy|Massage|Salon|Barber|Gym|Fitness|Yoga|Dentist|Doctor|Attorney|Plumber|Electrician|Painter|Contractor|Builder|Architect|Engineer|Accountant|Bookkeeper|Tax|Insurance|Real Estate|Realtor|Bakery|Restaurant|Cafe|Bar|Hotel|Boutique|Store|Shop|Market|Grocery|Pharmacy|Clinic|Hospital)\b/i,
  // Business type patterns
  /\b[A-Z][a-z]+ [A-Z][a-z]+ (?:Dental|Medical|Law|Auto|Roofing|HVAC|Plumbing|Dentistry|Legal|Law|Chiropractic|Physical Therapy|Massage|Salon|Barber|Gym|Fitness|Yoga|Dentist|Doctor|Attorney|Plumber|Electrician|Painter|Contractor|Builder|Architect|Engineer|Accountant|Bookkeeper|Tax|Insurance|Real Estate|Realtor|Bakery|Restaurant|Cafe|Bar|Hotel|Boutique|Store|Shop|Market|Grocery|Pharmacy|Clinic|Hospital)\b/,
];

const GENERAL_PATTERNS = [
  /\bhow do i\b/i,
  /\bwhat is\b/i,
  /\bgive me\b/i,
  /\bshow me\b/i,
  /\bexplain\b/i,
  /\bhelp me\b/i,
  /\bhow should i\b/i,
  /\bwhat's the\b/i,
  /\btell me about\b/i,
  /\bwhat are\b/i,
  /\bhow can i\b/i,
  /\bwhat do you think\b/i,
  /\bshould i\b/i,
  /\bcan you\b/i,
  /\bhow to\b/i,
  /\bstrategies for\b/i,
  /\badvice on\b/i,
  /\bguide to\b/i,
  /\bsteps to\b/i,
  /\bprocess for\b/i
];

const HYBRID_PATTERNS = [
  // Queries that ask for both research and advice
  /\bhow should i (approach|pitch|sell to|call) (?:the|a|an)?\s+.*?(?:in|at|near|from|around)?\s*.*?\b/i,
  /\bwhat would be the best (approach|strategy|pitch|script) for (?:the|a|an)?\s+.*?(?:in|at|near|from|around)?\s*.*?\b/i,
  /\bhow should i (handle|deal with) (?:the|a|an)?\s+.*?(?:in|at|near|from|around)?\s*.*?\b/i,
];

export const detectQueryType = (query: string): QueryDetectionResult => {
  const trimmedQuery = query.trim();
  
  // Check for hybrid patterns first
  for (const pattern of HYBRID_PATTERNS) {
    const match = trimmedQuery.match(pattern);
    if (match) {
      // Extract business name from hybrid query
      const businessNameMatch = trimmedQuery.match(/(?:the|a|an)?\s+([A-Z][a-z]+\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/);
      const businessName = businessNameMatch ? businessNameMatch[1].trim() : undefined;
      
      return {
        type: 'hybrid',
        businessName,
        location: extractLocation(trimmedQuery)
      };
    }
  }
  
  // Check for business patterns
  for (const pattern of BUSINESS_PATTERNS) {
    const match = trimmedQuery.match(pattern);
    if (match) {
      // Extract business name and location
      let businessName = '';
      let location = '';
      
      // Different regexes have different capture groups
      if (match[2] && !match[1].toLowerCase().match(/(is|would|analyze|research|what do you think of|evaluate|assess|research|analyze|look up|evaluate|assess)/)) {
        // Pattern where the first capture group is the business name
        businessName = match[1]?.trim();
      } else if (match[2]) {
        // Pattern like "is [business] good?" - business name is in the second capture
        businessName = match[2]?.trim();
        if (match[3]) {
          location = match[3]?.trim();
        }
      } else {
        // Pattern that might match a company name directly
        businessName = match[0]?.trim();
      }
      
      // If no location was found in match, try to extract from the full query
      if (!location) {
        location = extractLocation(trimmedQuery);
      }
      
      // Validate that the business name looks legitimate
      if (businessName && looksLikeBusinessName(businessName)) {
        return {
          type: 'business-research',
          businessName: businessName,
          location: location || undefined
        };
      }
    }
  }
  
  // Check for general patterns
  for (const pattern of GENERAL_PATTERNS) {
    if (pattern.test(trimmedQuery)) {
      return {
        type: 'general'
      };
    }
  }
  
  // Default to general if no pattern matches
  return {
    type: 'general'
  };
};

function extractLocation(query: string): string | undefined {
  // Look for location patterns in the query
  const locationMatch = query.match(
    /(?:in|at|near|from|around)\s+(.*?)(?:\s|$|,|\.|\?|!)/i
  );
  
  if (locationMatch && locationMatch[1]) {
    // Clean up the location text
    let location = locationMatch[1].trim();
    
    // Remove common words that aren't locations
    location = location.replace(/\b(?:the|a|an|this|that)\b/gi, '').trim();
    
    // Check if it looks like a real location
    if (isLikelyLocation(location)) {
      return location;
    }
  }
  
  return undefined;
}

function isLikelyLocation(text: string): boolean {
  const locationIndicators = [
    // US states
    /\b(Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New\s+Hampshire|New\s+Jersey|New\s+Mexico|New\s+York|North\s+Carolina|North\s+Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode\s+Island|South\s+Carolina|South\s+Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West\s+Virginia|Wisconsin|Wyoming|AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)\b/i,
    // Major US cities
    /\b(Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New\s+Hampshire|New\s+Jersey|New\s+Mexico|New\s+York|North\s+Carolina|North\s+Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode\s+Island|South\s+Carolina|South\s+Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West\s+Virginia|Wisconsin|Wyoming|New York|Los Angeles|Chicago|Houston|Phoenix|Philadelphia|San Antonio|San Diego|Dallas|San Jose|Austin|Jacksonville|Fort Worth|Columbus|Charlotte|San Francisco|Indianapolis|Seattle|Denver|Washington|Boston|Nashville|El Paso|Detroit|Portland|Memphis|Oklahoma City|Las Vegas|Louisville|Baltimore|Milwaukee|Albuquerque|Tucson|Fresno|Sacramento|Mesa|Atlanta|Kansas City|Colorado Springs|Miami|Raleigh|Omaha|Long Beach|Virginia Beach|Oakland|Minneapolis|Tulsa|Arlington|New Orleans|Wichita|Cleveland|Tampa|Bakersfield|Aurora|Anaheim|Honolulu|Santa Ana|Riverside|Corpus Christi|Lexington|Stockton|Henderson|Saint Paul|St. Paul|St Paul|Cincinnati|Pittsburgh|Greensboro|Lincoln|Anchorage|Plano|Orlando|Irvine|Newark|Chula Vista|Toledo|Fort Wayne|St. Louis|St Louis|Saint Louis|Madison|Lubbock|Chandler|Scottsdale|Glendale|Reno|Rochester|Glendale|Hialeah|Garland|Norfolk|Fremont|Cupertino|Winston-Salem|Arlington|Columbus|Peoria|Hendersonville|Chattanooga|Tempe|Irving|Concord|Killeen|Springfield|Santa Clarita|Pembroke Pines|Elk Grove|Salem|Lancaster|Eugene|Palmdale|Salinas|Corona|Flint|Thousand Oaks|Carmel|Waco|Hartford|Coral Springs|Allentown|Concord|Round Rock|Denton|Odessa|Miami Gardens|Richardson|Abilene|Provo|Waterbury|McAllen|Hollywood|Boulder|Pomona|Columbia|Lakewood|Allen|Tuscaloosa|Bridgeport|Costa Mesa|Round Rock|Davenport|Sunnyvale|McKinney|Charleston|Midland|Bellevue|Columbia|Wilmington|Athens|Carrollton|Novi|Round Lake Beach|Grapevine|Lakeland|Sugar Land|Surprise|East Lansing|Bend|Gainesville|Carlsbad|South Bend|Warren|Vancouver|Cambridge|Ann Arbor|Midland|Odessa|Lafayette|New Haven|Murrieta|Cedar Rapids|Beaumont|Lorain|Miami Beach|Lafayette|Olathe|Daly City|Chico|Haltom City|Frisco|North Charleston|Springfield|Palm Bay|Rockford|Erie|Tyler|Spokane Valley|Waterloo|Oakland|Pompano Beach|Gastonia|Kenosha|Huntsville|Grand Junction|Fayetteville|Thornton|Roseville|Gainesville|Fullerton|Montgomery|Shreveport|Knoxville|Killeen|Visalia|Hampton|McKinney|Worcester|Little Rock|Odessa|Richardson|Ogden|Lancaster|Amarillo|Burbank|Provo|Richmond|Athens|Berkeley|Providence|Murrieta|Columbia|Cary|Newport News|Chattanooga|Tempe|Sandy Springs|Boulder|Green Bay|Daly City|Suffolk|Warwick|Cape Coral|Clearwater|Round Rock|Eau Claire|Greeley|Thibodaux|Lafayette|Carrollton|Bellevue|Midland|Wichita Falls|El Monte|Springfield|Orem|Lansing|Costa Mesa|Independence|Davie|Coral Springs|North Las Vegas|Peoria|Mobile|West Valley City|Norman|Champaign|Pueblo|High Point|Centennial|Gresham|Alexandria|Portsmouth|Lakewood|Antioch|Salisbury|Springfield|East Orange|Miami Gardens|Wichita Falls|El Monte|Springfield|Orem|Lansing|Costa Mesa|Independence|Davie|Coral Springs|North Las Vegas|Peoria|Mobile|West Valley City|Norman|Champaign|Pueblo|High Point|Centennial|Gresham|Alexandria|Portsmouth|Lakewood|Antioch|Salisbury)\b/i,
    // General location patterns
    /[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?,\s*[A-Z]{2}/, // City, ST
    /[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\s+(TX|NY|CA|FL|IL|PA|OH|GA|NC|MI|NJ|MA|WA|AZ|IN|TN|MO|MD|WI|CO|MN|SC|AL|LA|KY|OR|OK|CT|UT|IA|NV|AR|MS|KS|NM|NE|WV|ID|HI|ME|NH|RI|MT|DE|SD|ND|AK|VT|WY)/i, // City ST
  ];
  
  return locationIndicators.some(pattern => pattern.test(text));
}

function looksLikeBusinessName(text: string): boolean {
  // Check if the text looks like a business name
  const businessIndicators = [
    /\b(Inc|LLC|Corp|Company|Group|Firm|Practice|Associates|Studio|Company|Labs|Ltd|Co)\b/i,
    /\b(Dental|Medical|Law|Auto|Roofing|HVAC|Plumbing|Dentistry|Legal|Law|Chiropractic|Physical Therapy|Massage|Salon|Barber|Gym|Fitness|Yoga|Dentist|Doctor|Attorney|Plumber|Electrician|Painter|Contractor|Builder|Architect|Engineer|Accountant|Bookkeeper|Tax|Insurance|Real Estate|Realtor|Bakery|Restaurant|Cafe|Bar|Hotel|Boutique|Store|Shop|Market|Grocery|Pharmacy|Clinic|Hospital)\b/i,
    /\b[A-Z][a-z]+\s+[A-Z][a-z]+\s+[A-Z][a-z]+\b/, // 3+ capitalized words
    /\b[A-Z][a-z]+\s+[A-Z][a-z]+\b/ // At least 2 capitalized words that could be a business
  ];

  return businessIndicators.some(pattern => pattern.test(text));
}