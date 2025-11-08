'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Upload,
  Search,
  Zap,
  Globe,
  Shield,
  Activity,
  Target,
  Download,
  Clock,
  Mail,
  Phone,
  Users
} from 'lucide-react';

// Define TypeScript interfaces
interface LeadGenResult {
  id: string;
  businessName: string;
  website: string;
  primaryContactName: string;
  primaryContactEmail: string;
  primaryContactTitle: string;
  phone: string;
  address: string;
  emailStatus: 'unverified' | 'verified' | 'invalid';
  confidenceScore: number;
  source: string; // 'Google Maps', 'Apollo.io', 'Hunter.io', etc.
}

interface EnrichmentResult {
  id: string;
  email: string;
  status: 'valid' | 'invalid' | 'unknown';
  confidence: number;
  firstName?: string;
  lastName?: string;
  title?: string;
}

interface SearchResult {
  email: string;
  type: string;
  confidence: number;
  name?: string;
  title?: string;
}

const LeadGeneration = () => {
  const [activeTab, setActiveTab] = useState<'generate' | 'search' | 'results'>('generate');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [leadGenResults, setLeadGenResults] = useState<LeadGenResult[]>([]);
  const [enrichmentResults, setEnrichmentResults] = useState<EnrichmentResult[]>([]);
  const [searchDomain, setSearchDomain] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [verificationStatus, setVerificationStatus] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'text/csv') {
      setCsvFile(file);
      console.log('CSV file uploaded:', file.name);
      
      // Process the CSV file when it's uploaded
      parseCsvFile(file);
    } else if (file) {
      alert('Please upload a valid CSV file');
    }
  };

  const parseCsvFile = (file: File) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split(/\r?\n/); // Handle both Windows and Unix line endings
      
      // More robust CSV parsing that handles commas inside quoted fields
      const parseCsvLine = (line: string): string[] => {
        const values: string[] = [];
        let currentValue = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
          const char = line[i];
          
          if (char === '"') {
            // Check if it's an escaped quote ("")
            if (i + 1 < line.length && line[i + 1] === '"') {
              currentValue += '"';
              i++; // Skip the next quote
            } else {
              inQuotes = !inQuotes;
            }
          } else if (char === ',' && !inQuotes) {
            values.push(currentValue.trim());
            currentValue = '';
          } else {
            currentValue += char;
          }
        }
        
        values.push(currentValue.trim());
        return values;
      };
      
      // Parse headers (first line)
      if (lines.length <= 1) {
        console.error('CSV file is empty or has no data');
        return;
      }
      
      const rawHeaders = parseCsvLine(lines[0]);
      const headers = rawHeaders.map(header => 
        header.toLowerCase()
          .replace(/[^a-z0-9 ]/g, '') // Remove special characters
          .replace(/\s+/g, '') // Remove spaces
      );
      
      const importedLeads: LeadGenResult[] = [];
      
      // Parse data rows
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i]?.trim();
        if (!line) continue; // Skip empty lines
        
        const values = parseCsvLine(line);
        const row: Record<string, string> = {};
        
        // Map values to headers
        headers.forEach((header, index) => {
          row[header] = values[index]?.trim() || '';
        });
        
        // Map the CSV fields to our LeadGenResult structure with enhanced fallback options
        const mappedLead: LeadGenResult = {
          id: `csv-${Date.now()}-${i}`,
          businessName: 
            row.businessname || 
            row.companyname || 
            row.company || 
            row.client || 
            row.business || 
            row.organization || 
            row.firm || 
            row.accountname || 
            'Unnamed Business',
          website: 
            row.website || 
            row.domain || 
            row.url || 
            row.internet || 
            row.webaddress || 
            row.businesswebsite || 
            row.companywebsite || 
            '',
          primaryContactName: 
            row.primarycontactname || 
            row.contactname || 
            row.name || 
            `${row.firstname || ''} ${row.lastname || ''}`.trim() ||
            `${row.first || ''} ${row.last || ''}`.trim() ||
            row.fullname || 
            row.ownername || 
            row.contactperson || 
            'Contact Needed',
          primaryContactEmail: 
            row.primarycontactemail || 
            row.email || 
            row.contactemail || 
            row.businesscontactemail || 
            row.primaryemail || 
            row.businessemail || 
            row.workemail || 
            '',
          primaryContactTitle: 
            row.primarycontacttitle || 
            row.title || 
            row.position || 
            row.jobtitle || 
            row.role || 
            row.designation || 
            row.job || 
            row.occupation || 
            '',
          phone: 
            row.phone || 
            row.businessphone || 
            row.contactphone || 
            row.primaryphone || 
            row.mobile || 
            row.telephone || 
            row.cellphone || 
            row.phonenumber || 
            '',
          address: 
            row.address || 
            row.street || 
            row.streetaddress || 
            row.businessaddress || 
            row.location || 
            row.fulladdress || 
            row.addressline1 || 
            row.businesslocation || 
            '',
          emailStatus: row.primarycontactemail || row.email ? 'verified' : 'unverified',
          confidenceScore: 
            parseInt(row.confidencescore || row.confidence || row.score || '50', 10) || 50,
          source: row.source || 'CSV Import'
        };
        
        importedLeads.push(mappedLead);
      }
      
      // Add the imported leads to our results
      setLeadGenResults(prev => [...prev, ...importedLeads]);
      console.log(`Processed ${importedLeads.length} leads from CSV`);
    };
    
    reader.readAsText(file);
  };

  const processLeads = async () => {
    if (!csvFile) {
      alert('Please upload a CSV file first');
      return;
    }
    
    setIsProcessing(true);
    
    // Save the leads to the database via API call
    try {
      // Prepare leads for API call
      const leadsToSave = leadGenResults.map(lead => ({
        name: lead.primaryContactName,
        company: lead.businessName,
        email: lead.primaryContactEmail,
        phone: lead.phone,
        website: lead.website,
        title: lead.primaryContactTitle,
        source: lead.source,
        status: 'new', // Default status for newly imported leads
        priorityTier: mapUrgencyToPriority(lead.confidenceScore),
        address: lead.address
      }));
      
      // Call the API to save leads to database
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ leads: leadsToSave })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to save leads: ${response.statusText}`);
      }
      
      const result = await response.json();
      console.log(`Successfully saved ${result.savedCount} leads to database`);
      
      // Simulate additional processing for enrichment
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock enrichment results - in a real app, this would come from API calls
      const mockResults: EnrichmentResult[] = [];
      
      // For each lead, simulate enrichment with external services
      for (const lead of leadGenResults) {
        if (lead.website && !lead.primaryContactEmail) {
          // Simulate finding email using domain
          const domain = lead.website.replace('www.', '').replace('http://', '').replace('https://', '').split('/')[0];
          
          // In reality, this would call Hunter.io, Apollo, etc. APIs
          const mockEmail = `${lead.primaryContactName.toLowerCase().replace(/\s+/g, '.')}@${domain}`;
          
          const enriched: EnrichmentResult = {
            id: lead.id,
            email: mockEmail,
            status: 'valid',
            confidence: 85,
            firstName: lead.primaryContactName.split(' ')[0],
            lastName: lead.primaryContactName.split(' ').slice(1).join(' ') || '',
            title: lead.primaryContactTitle
          };
          
          mockResults.push(enriched);
        } else if (lead.primaryContactEmail) {
          // If email already exists, just verify it
          mockResults.push({
            id: lead.id,
            email: lead.primaryContactEmail,
            status: 'valid',
            confidence: 95,
            firstName: lead.primaryContactName.split(' ')[0],
            lastName: lead.primaryContactName.split(' ').slice(1).join(' ') || '',
            title: lead.primaryContactTitle
          });
        }
      }
      
      // Update the lead generation results with enriched data
      const updatedResults = leadGenResults.map(lead => {
        const enriched = mockResults.find(res => res.id === lead.id);
        if (enriched) {
          return {
            ...lead,
            primaryContactEmail: enriched.email,
            emailStatus: 'verified',
            confidenceScore: enriched.confidence
          };
        }
        return lead;
      });
      
      setLeadGenResults(updatedResults);
      setEnrichmentResults(mockResults);
      setIsProcessing(false);
      
      // Show success message
      alert(`Processed and saved ${updatedResults.length} leads to the database successfully!`);
    } catch (error) {
      console.error('Error processing leads:', error);
      setIsProcessing(false);
      alert('Error processing leads. Please try again.');
    }
  };
  
  // Helper function to map confidence score to priority tier
  const mapUrgencyToPriority = (confidenceScore: number): string => {
    if (confidenceScore >= 90) return 'A+';
    if (confidenceScore >= 80) return 'A';
    if (confidenceScore >= 70) return 'B+';
    if (confidenceScore >= 60) return 'B';
    if (confidenceScore >= 50) return 'C';
    return 'C-';
  };

  const searchDomainEmails = async () => {
    if (!searchDomain) return;
    
    setIsProcessing(true);
    
    // Simulate API call to Hunter.io or similar service
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const mockSearchResults: SearchResult[] = [
      { email: `contact@${searchDomain}`, type: 'info', confidence: 90 },
      { email: `info@${searchDomain}`, type: 'info', confidence: 85 },
      { email: `john.smith@${searchDomain}`, type: 'personal', confidence: 95, name: 'John Smith', title: 'CEO' },
      { email: `sarah.j@${searchDomain}`, type: 'personal', confidence: 90, name: 'Sarah Johnson', title: 'Owner' }
    ];
    
    setSearchResults(mockSearchResults);
    setIsProcessing(false);
  };

  const verifyEmail = async (email: string) => {
    setVerificationStatus(prev => ({ ...prev, [email]: 'verifying' }));
    
    // Simulate verification API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setVerificationStatus(prev => ({ ...prev, [email]: 'verified' }));
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge variant="default" className="bg-green-100 text-green-800">Verified</Badge>;
      case 'invalid':
        return <Badge variant="default" className="bg-red-100 text-red-800">Invalid</Badge>;
      case 'verifying':
        return <Badge variant="default" className="bg-yellow-100 text-yellow-800">Verifying</Badge>;
      default:
        return <Badge variant="outline">Unverified</Badge>;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Target className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold">Lead Generation & Email Discovery</CardTitle>
              <p className="text-sm text-muted-foreground">Find and verify decision-maker emails</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button size="sm">
              <Zap className="h-4 w-4 mr-2" />
              Auto-Process
            </Button>
          </div>
        </div>
        
        <div className="flex border-b mt-6">
          <button
            className={`py-2 px-4 font-medium text-sm ${activeTab === 'generate' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('generate')}
          >
            <Upload className="h-4 w-4 inline mr-2" />
            Upload CSV
          </button>
          <button
            className={`py-2 px-4 font-medium text-sm ${activeTab === 'search' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('search')}
          >
            <Search className="h-4 w-4 inline mr-2" />
            Domain Search
          </button>
          <button
            className={`py-2 px-4 font-medium text-sm ${activeTab === 'results' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('results')}
          >
            <Activity className="h-4 w-4 inline mr-2" />
            Results
          </button>
        </div>
      </CardHeader>
      <CardContent>
        {activeTab === 'generate' && (
          <div>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto text-gray-400" />
              <h3 className="mt-4 text-lg font-medium">Upload Lead List</h3>
              <p className="mt-2 text-sm text-gray-500">
                Upload a CSV file with business data (Business Name, Website, Phone, Address)
              </p>
              <div className="mt-6">
                <label className="relative cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
                  <span>Choose CSV File</span>
                  <input 
                    type="file" 
                    className="sr-only" 
                    accept=".csv"
                    onChange={handleFileUpload}
                    ref={fileInputRef}
                  />
                </label>
                {csvFile && (
                  <p className="mt-2 text-sm text-gray-600">
                    Selected file: {csvFile.name}
                  </p>
                )}
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
              <h4 className="font-medium text-blue-800 flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Data Enrichment Process
              </h4>
              <p className="mt-2 text-sm text-blue-700">
                Your uploaded CSV will be processed through our enrichment pipeline:
              </p>
              <ol className="mt-3 space-y-2 text-sm text-blue-700 list-decimal list-inside">
                <li>Domain validation and email pattern detection</li>
                <li>API enrichment using Hunter.io, Apollo.io, and RocketReach</li>
                <li>Email verification with NeverBounce</li>
                <li>Lead scoring and qualification</li>
              </ol>
            </div>

            <Button 
              className="w-full mt-6" 
              onClick={processLeads} 
              disabled={isProcessing || !csvFile}
            >
              {isProcessing ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Processing Leads...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  Start Enrichment Process
                </>
              )}
            </Button>
          </div>
        )}

        {activeTab === 'search' && (
          <div>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Domain to Search</label>
              <div className="flex">
                <Input
                  type="text"
                  placeholder="e.g., techsolutions.com"
                  value={searchDomain}
                  onChange={(e) => setSearchDomain(e.target.value)}
                  className="rounded-r-none"
                />
                <Button 
                  className="rounded-l-none" 
                  onClick={searchDomainEmails}
                  disabled={isProcessing || !searchDomain}
                >
                  <Search className="h-4 w-4" />
                </Button>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Enter a domain to find all associated email addresses
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-medium text-yellow-800 flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Domain Search Process
              </h4>
              <p className="mt-2 text-sm text-yellow-700">
                This process discovers email addresses from domains using:
              </p>
              <ul className="mt-3 space-y-1 text-sm text-yellow-700 list-disc list-inside">
                <li>Hunter.io API for domain-based email discovery</li>
                <li>Pattern guessing for common email formats</li>
                <li>Social media profile correlation</li>
                <li>Verification with email validation services</li>
              </ul>
            </div>

            {searchResults.length > 0 && (
              <div className="mt-6">
                <h4 className="font-medium mb-3">Domain Search Results</h4>
                <div className="space-y-3">
                  {searchResults.map((result, index) => (
                    <div key={index} className="border rounded-lg p-4 hover:bg-muted/50">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">{result.email}</div>
                          {result.name && (
                            <div className="text-sm text-muted-foreground">
                              {result.name} - {result.title}
                            </div>
                          )}
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {result.confidence}% confidence
                        </Badge>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => verifyEmail(result.email)}
                        >
                          Verify
                        </Button>
                        <Button size="sm">Add to List</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'results' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">Lead Generation Results</h3>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export Results
                </Button>
                <Button size="sm">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload to GHL
                </Button>
              </div>
            </div>

            {leadGenResults.length > 0 ? (
              <div className="border rounded-lg overflow-hidden">
                <div className="grid grid-cols-10 gap-4 px-4 py-3 border-b text-sm font-medium bg-muted/50">
                  <div className="col-span-2">Business</div>
                  <div className="col-span-2">Contact</div>
                  <div className="col-span-2">Email</div>
                  <div className="col-span-1">Title</div>
                  <div className="col-span-1">Status</div>
                  <div className="col-span-1">Confidence</div>
                  <div className="col-span-1">Actions</div>
                </div>
                <div className="divide-y">
                  {leadGenResults.map((lead) => (
                    <div key={lead.id} className="grid grid-cols-10 gap-4 px-4 py-3 text-sm">
                      <div className="col-span-2">
                        <div className="font-medium">{lead.businessName}</div>
                        <div className="text-muted-foreground">{lead.website}</div>
                      </div>
                      <div className="col-span-2">
                        {lead.primaryContactName}
                        <div className="text-muted-foreground text-xs">{lead.phone}</div>
                      </div>
                      <div className="col-span-2 flex items-center gap-2">
                        {lead.primaryContactEmail}
                        {getStatusBadge(lead.emailStatus)}
                      </div>
                      <div className="col-span-1">{lead.primaryContactTitle}</div>
                      <div className="col-span-1">
                        <Badge variant="outline" className="text-xs capitalize">
                          {lead.source.toLowerCase()}
                        </Badge>
                      </div>
                      <div className="col-span-1">{lead.confidenceScore}%</div>
                      <div className="col-span-1">
                        <Button size="sm" variant="outline">
                          <Mail className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Activity className="h-12 w-12 mx-auto text-gray-400" />
                <h3 className="mt-4 text-lg font-medium">No results yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Upload a CSV or search a domain to generate leads
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export { LeadGeneration };