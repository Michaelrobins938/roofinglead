import { BusinessResearch, BusinessReview, SocialProfiles, ActivityData, WebsiteAnalysis } from '../types/research';

export class ResearchEngine {
  private searchApiKey = process.env.GOOGLE_PLACES_API_KEY;
  private webScrapingEnabled = true;

  async researchBusiness(query: string): Promise<BusinessResearch | null> {
    try {
      // Extract business information from query
      const businessInfo = this.parseBusinessQuery(query);
      if (!businessInfo) return null;

      console.log('🔍 Researching business:', businessInfo);

      // Run multiple research sources in parallel
      const [googleData, websiteData, socialData, reviewData] = await Promise.allSettled([
        this.searchGoogleBusiness(businessInfo.name || '', businessInfo.location),
        this.analyzeWebsite(businessInfo.website),
        this.getSocialMediaPresence(businessInfo.name || ''),
        this.analyzeReviews(businessInfo.name || '', businessInfo.location)
      ]);

      // Compile results
      const research: BusinessResearch = {
        name: businessInfo.name,
        phone: this.extractPhone([googleData, websiteData]),
        email: this.extractEmail([googleData, websiteData, socialData, reviewData]),
        website: businessInfo.website || this.extractWebsite([googleData]),
        address: this.extractAddress([googleData]),
        industry: businessInfo.industry,
        reviews: this.extractReviews([googleData, websiteData, socialData, reviewData]),
        socialMedia: this.extractSocial([googleData, websiteData, socialData, reviewData]),
        recentActivity: this.extractActivity([googleData, websiteData, socialData]),
        confidence: this.calculateConfidence([googleData, websiteData, socialData, reviewData]),
        sources: this.extractSources([googleData, websiteData, socialData, reviewData]),
        location: businessInfo.location,
        employeeCount: businessInfo.employeeCount,
        established: businessInfo.established
      };

      return research;
    } catch (error) {
      console.error('Research error:', error);
      return null;
    }
  }

  // Parse natural language query to extract business info
  private parseBusinessQuery(query: string): Partial<BusinessResearch> | null {
    // Business name + location patterns
    const locationPatterns = [
      /(?:is|would|analyze|research|what do you think of)\s+(.*?)\s+(?:in|at|near|from|around)\s+(.*?)(?:\s|$|\?)/i,
      /(?:is|would|analyze|research|what do you think of)\s+(.*?)\s+(dallas|texas|new york|california|florida|illinois|ohio|georgia|north carolina|michigan|washington|arizona|massachusetts|tennessee|indiana|maryland|minnesota|colorado|alabama|wisconsin|pennsylvania|utah|oklahoma|oregon|connecticut|delaware|kansas|nevada|new jersey|new mexico|idaho|oregon|maine|new hampshire|rhode island|vermont|west virginia|kentucky|south carolina|arkansas|mississippi|texas|oklahoma|alabama|tennessee|kentucky|arkansas|louisiana|oklahoma|arkansas|louisiana|mississippi|alabama|georgia|florida|south carolina|north carolina|virginia|west virginia|kentucky|tennessee|georgia|florida|miami|atlanta|austin|dallas|denver|seattle|portland|phoenix|las vegas|los angeles|san diego|san francisco|san jose|san antonio|houston|charlotte|raleigh|nashville|memphis|oklahoma city|boise|salt lake city|provo|reno|carson city|sacramento|santa barbara|eugene|bend|medford|kailua|honolulu|anchorage|fairbanks|juneau|boston|cambridge|providence|hartford|albany|buffalo|rochester|syracuse|albuquerque|tucson|mesa|scottsdale|tempe|chandler|glensdale|glendale|chandler|gilbert|peoria|surprise|avondale|goodyear|buckeye|el mirage|laveen|maricopa|queen creek|fountain hills|paradise valley|carefree|cave creek|apache junction|gold canyon|higley|litchfield park|morrison|north las vegas|henderson|boulder city|mesquite|caliente|overton|pahrump|yerington|carlin|elko|eureka|las vegas|reno|sparks|carson city|fayetteville|cary|wilmington|greensboro|charlotte|raleigh|winston-salem|durham|concord|gastonia|asheville|high point|hickory|goldsboro|jacksonville|orlando|tampa|st\. paul|duluth|bloomington|eden prairie|maple grove|minnetonka|blaine|coon rapids|eden prairie|plymouth|mankato|rochester|duluth|henderson|las vegas|reno|carson city|north las vegas|mesquite|boulder city|elko|carlin|pahrump|yerington|caliente|overton|mesa|scottsdale|tempe|chandler|gilbert|peoria|glendale|avondale|glenndale|goodyear|maricopa|buckeye|el mirage|laveen|queen creek|fountain hills|paradise valley|carefree|cave creek|apache junction|gold canyon|higley|litchfield park|fort lauderdale|tampa bay|miami|orlando|jacksonville|tallahassee|tampa|st\. petersburg|kissimmee|homestead|naples|sarasota|daytona beach|melbourne|vero beach|west palm beach|palm bay|lakeland|port st\. lucie|clearwater|st\. augustine|gainesville|pensacola|tuscaloosa|albuquerque|santa fe|abilene|amarillo|beaumont|brownsville|carrollton|college station|corpus christi|dallas|denton|edinburg|frisco|garland|grand prairie|houston|irving|killeen|laredo|lewisville|mcallen|mesquite|midland|new braunfels|odessa|pasadena|plano|richardson|san antonio|san marcos|southlake|sugar land|tyler|waco|wichita falls|abilene|amarillo|beaumont|brownsville|carrollton|college station|corpus christi|dallas|denton|edinburg|frisco|garland|grand prairie|houston|irving|killeen|laredo|lewisville|mcallen|mesquite|midland|new braunfells|odessa|pasadena|plano|richardson|san antonio|san marcos|southlake|sugar land|tyler|waco|wichita falls|austin)(?:\s|$|\?)/i,
      // Just business name patterns
      /(?:is|would|analyze|research|what do you think of|evaluate|assess)\s+(.*?)(?:\s|$|\?)/i,
      // "research [business name]"
      /(?:research|analyze|look up|evaluate|assess)\s+(.*?)(?:\s|$|\?)/i
    ];

    for (const pattern of locationPatterns) {
      const match = query.match(pattern);
      if (match) {
        const businessName = match[1]?.trim();
        const location = match[2]?.trim();

        // Validate that this looks like a business name
        if (businessName && this.looksLikeBusiness(businessName)) {
          return {
            name: businessName,
            location: location || null,
            confidence: 0.8
          };
        }
      }
    }

    // If no location pattern matched, check if it's just a business name
    const namePattern = /(?:is|would|analyze|research|what do you think of|evaluate|assess)\s+(.*?)(?:\s|$|\?)/i;
    const nameMatch = query.match(namePattern);
    if (nameMatch) {
      const businessName = nameMatch[1]?.trim();
      if (businessName && this.looksLikeBusiness(businessName)) {
        return {
          name: businessName,
          confidence: 0.7
        };
      }
    }

    return null;
  }

  // Check if text looks like a business name
  private looksLikeBusiness(text: string): boolean {
    const businessIndicators = [
      /\b(Inc|LLC|Corp|Company|Group|Firm|Practice|Associates|Studio|Company|Labs|Ltd|Co)\b/i,
      /\b(Dental|Medical|Law|Auto|Roofing|HVAC|Plumbing|Dentistry|Legal|Law|Chiropractic|Physical Therapy|Massage|Salon|Barber|Gym|Fitness|Yoga|Dentist|Doctor|Attorney|Plumber|Electrician|Painter|Contractor|Builder|Architect|Engineer|Accountant|Bookkeeper|Tax|Insurance|Real Estate|Realtor|Bakery|Restaurant|Cafe|Bar|Hotel|Boutique|Store|Shop|Market|Grocery|Pharmacy|Clinic|Hospital)\b/i,
      /\b[A-Z][a-z]+\s+[A-Z][a-z]+\s+[A-Z][a-z]+\b/, // 3+ capitalized words
      /\b[A-Z][a-z]+\s+[A-Z][a-z]+\b/ // At least 2 capitalized words that could be a business
    ];

    return businessIndicators.some(pattern => pattern.test(text));
  }

  // Google Business search
  private async searchGoogleBusiness(businessName: string, location?: string) {
    if (!this.searchApiKey) {
      console.warn('Google Places API key not found, skipping Google search');
      return { found: false };
    }

    try {
      const searchQuery = location ? `${businessName} ${location}` : businessName;
      const encodedQuery = encodeURIComponent(searchQuery);

      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodedQuery}&key=${this.searchApiKey}`
      );

      if (!response.ok) {
        console.error('Google Places API error:', response.status, await response.text());
        return { found: false };
      }

      const data = await response.json();
      const place = data.results?.[0];
      
      if (!place) {
        return { found: false };
      }

      // Get place details
      const detailsResponse = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&key=${this.searchApiKey}`
      );

      if (!detailsResponse.ok) {
        console.error('Google Places Details API error:', detailsResponse.status);
        return { found: false, ...place };
      }

      const detailsData = await detailsResponse.json();
      const placeDetails = detailsData.result;

      return {
        found: true,
        name: placeDetails.name,
        phone: placeDetails.formatted_phone_number,
        address: placeDetails.formatted_address,
        rating: placeDetails.rating,
        reviewsCount: placeDetails.user_ratings_total,
        placeId: placeDetails.place_id,
        website: placeDetails.website,
        types: placeDetails.types,
        openingHours: placeDetails.opening_hours
      };
    } catch (error) {
      console.error('Error searching Google Business:', error);
      return { found: false };
    }
  }

  // Website analysis
  private async analyzeWebsite(website?: string) {
    if (!website || !this.webScrapingEnabled) return null;
    
    try {
      const response = await fetch(website, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; ForsytheBot/1.0; +http://forsythe.com/bot)'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const html = await response.text();
      
      // Extract key information
      const hasBooking = /booking|appointment|schedule|calendar|reserv|booknow|book-now|book_now/i.test(html);
      const hasPhone = /(\d{3}[-.\s]?\d{3}[-.\s]?\d{4})|(\(\d{3}\)\s?\d{3}[-.\s]?\d{4})|(tel:)|(\+1\s?\d{3}[-.\s]?\d{3}[-.\s]?\d{4})/i.test(html);
      const hasContact = /contact|email|enquiry|inquiry|get-in-touch|contact-us|contact_us/i.test(html);
      const hasPricing = /price|cost|fee|pricing|plan|package|packages|investment|investment|monthly|yearly|payment/i.test(html);
      
      return {
        url: website,
        hasOnlineBooking: hasBooking,
        hasPhoneContact: hasPhone,
        hasContactForm: hasContact,
        hasPricingPage: hasPricing,
        loadTime: Date.now(), // Simplified
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Website analysis error:', error);
      return null;
    }
  }

  // Social media presence
  private async getSocialMediaPresence(businessName: string) {
    // Simplified - in real implementation, check Facebook, Instagram, LinkedIn, etc.
    // This would typically involve searching social media APIs or scraping
    return {
      facebook: null,
      instagram: null,
      linkedin: null,
      twitter: null,
      hasSocialPresence: false
    };
  }

  // Reviews analysis
  private async analyzeReviews(businessName: string, location?: string) {
    // Simplified - in real implementation, would check multiple review platforms
    // This is a mock implementation to show the structure
    return [];
  }

  private extractPhone(results: PromiseSettledResult<any>[]): string | undefined {
    for (const result of results) {
      if (result.status === 'fulfilled' && result.value?.phone) {
        return result.value.phone;
      }
    }
    return undefined;
  }

  private extractEmail(results: PromiseSettledResult<any>[]): string | undefined {
    // For now, email would typically come from website analysis
    const websiteResult = results.find(r => r.status === 'fulfilled' && r.value?.email);
    if (websiteResult?.status === 'fulfilled' && websiteResult.value?.email) {
      return websiteResult.value.email;
    }
    // In a full implementation, we would extract email from website HTML
    return undefined;
  }

  private extractWebsite(results: PromiseSettledResult<any>[]): string | undefined {
    const googleResult = results.find(r => r.status === 'fulfilled' && r.value?.website);
    if (googleResult?.status === 'fulfilled') {
      return googleResult.value?.website;
    }
    return undefined;
  }

  private extractAddress(results: PromiseSettledResult<any>[]): string | undefined {
    const googleResult = results.find(r => r.status === 'fulfilled' && r.value?.address);
    if (googleResult?.status === 'fulfilled') {
      return googleResult.value?.address;
    }
    return undefined;
  }

  private extractReviews(results: PromiseSettledResult<any>[]): BusinessReview[] {
    const reviewResult = results.find(r => r.status === 'fulfilled' && Array.isArray(r.value));
    if (reviewResult?.status === 'fulfilled' && Array.isArray(reviewResult.value)) {
      return reviewResult.value;
    }
    return [];
  }

  private extractSocial(results: PromiseSettledResult<any>[]): SocialProfiles | null {
    const socialResult = results.find(r => r.status === 'fulfilled' && r.value);
    if (socialResult?.status === 'fulfilled') {
      return socialResult.value;
    }
    return null;
  }

  private extractActivity(results: PromiseSettledResult<any>[]): ActivityData[] {
    // Compile recent activity from various sources
    return [];
  }

  private calculateConfidence(results: PromiseSettledResult<any>[]): number {
    const successfulResults = results.filter(r => r.status === 'fulfilled' && r.value !== null && r.value?.found !== false).length;
    return Math.min(successfulResults / results.length, 1.0);
  }

  private extractSources(results: PromiseSettledResult<any>[]): string[] {
    const sources: string[] = [];
    
    results.forEach((result, index) => {
      if (result.status === 'fulfilled' && result.value) {
        const sourceNames = ['Google Business', 'Website Analysis', 'Social Media', 'Reviews'];
        const sourceValue = result.value;
        
        if (sourceValue.found === false) {
          return; // Skip unfound sources
        }
        
        if (sourceValue.rating && sourceValue.reviewsCount) {
          sources.push(`${sourceNames[index]} - ${sourceValue.rating}/5 stars (${sourceValue.reviewsCount} reviews)`);
        } else if (sourceValue.name) {
          sources.push(`${sourceNames[index]} - ${sourceValue.name}`);
        } else if (sourceValue.url) {
          sources.push(`${sourceNames[index]} - ${sourceValue.url}`);
        } else if (sourceValue.hasSocialPresence) {
          sources.push(`${sourceNames[index]} - ${sourceValue.hasSocialPresence ? 'Found' : 'Not found'}`);
        }
      }
    });
    
    return sources;
  }
}