// src/components/features/LeadEnrichment.tsx

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Target,
  TrendingUp,
  Search,
  Users,
  Building,
  Mail,
  Phone,
  Globe,
  MapPin,
  Calendar,
  Plus,
  Download,
  Upload,
  Bot,
  Zap,
  BarChart3
} from 'lucide-react';

export const LeadEnrichment = () => {
  const [enrichmentProgress, setEnrichmentProgress] = useState(0);
  const [isEnriching, setIsEnriching] = useState(false);
  const [enrichmentStats, setEnrichmentStats] = useState({
    totalLeads: 1247,
    enriched: 892,
    enrichedPercentage: 72,
    foundEmails: 756,
    foundPhones: 643,
    companyData: 912,
    socialProfiles: 421
  });

  const startEnrichment = async () => {
    setIsEnriching(true);
    setEnrichmentProgress(0);
    
    // Simulate enrichment process
    for (let i = 0; i <= 10; i++) {
      await new Promise(resolve => setTimeout(resolve, 300));
      setEnrichmentProgress(i * 10);
    }
    
    setEnrichmentStats({
      totalLeads: 1247,
      enriched: 956,
      enrichedPercentage: 77,
      foundEmails: 812,
      foundPhones: 701,
      companyData: 963,
      socialProfiles: 487
    });
    
    setIsEnriching(false);
  };

  const enrichmentSources = [
    { name: 'Email Validation', found: 756, total: 1247, color: 'bg-blue-500' },
    { name: 'Phone Numbers', found: 643, total: 1247, color: 'bg-green-500' },
    { name: 'Company Data', found: 912, total: 1247, color: 'bg-purple-500' },
    { name: 'Social Profiles', found: 421, total: 1247, color: 'bg-yellow-500' }
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Lead Enrichment
            </CardTitle>
            <CardDescription>
              Enhance your lead data with AI-powered enrichment
            </CardDescription>
          </div>
          <Button onClick={startEnrichment} disabled={isEnriching}>
            <Zap className="h-4 w-4 mr-2" />
            {isEnriching ? 'Enriching...' : 'Enrich Leads'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Enrichment Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Enrichment Progress</span>
            <span>{enrichmentStats.enrichedPercentage}%</span>
          </div>
          <Progress value={enrichmentProgress} className="h-2" />
        </div>

        {/* Enrichment Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="text-center p-3 border rounded-lg">
            <div className="text-2xl font-bold">{enrichmentStats.enriched}</div>
            <div className="text-xs text-muted-foreground">Enriched</div>
          </div>
          <div className="text-center p-3 border rounded-lg">
            <div className="text-2xl font-bold">{enrichmentStats.foundEmails}</div>
            <div className="text-xs text-muted-foreground">Emails Found</div>
          </div>
          <div className="text-center p-3 border rounded-lg">
            <div className="text-2xl font-bold">{enrichmentStats.foundPhones}</div>
            <div className="text-xs text-muted-foreground">Phones Found</div>
          </div>
          <div className="text-center p-3 border rounded-lg">
            <div className="text-2xl font-bold">{enrichmentStats.socialProfiles}</div>
            <div className="text-xs text-muted-foreground">Social Profiles</div>
          </div>
          <div className="text-center p-3 border rounded-lg">
            <div className="text-2xl font-bold">78%</div>
            <div className="text-xs text-muted-foreground">Accuracy</div>
          </div>
          <div className="text-center p-3 border rounded-lg">
            <div className="text-2xl font-bold">2.4s</div>
            <div className="text-xs text-muted-foreground">Avg. Time</div>
          </div>
        </div>

        {/* Data Sources */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Data Sources</h3>
          <div className="space-y-3">
            {enrichmentSources.map((source, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${source.color}`}></div>
                  <span className="font-medium">{source.name}</span>
                </div>
                <div className="text-right">
                  <div className="font-medium">{source.found}/{source.total}</div>
                  <div className="text-xs text-muted-foreground">
                    {Math.round((source.found / source.total) * 100)}% found
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Enrichment Tools */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Enrichment Tools</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-auto py-4 flex-col gap-2">
              <Bot className="h-5 w-5" />
              <span>AI Enrichment</span>
              <span className="text-xs text-muted-foreground">Auto-fill missing data</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2">
              <Search className="h-5 w-5" />
              <span>Email Finder</span>
              <span className="text-xs text-muted-foreground">Find verified emails</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2">
              <Phone className="h-5 w-5" />
              <span>Phone Lookup</span>
              <span className="text-xs text-muted-foreground">Find phone numbers</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2">
              <Building className="h-5 w-5" />
              <span>Company Data</span>
              <span className="text-xs text-muted-foreground">Verify company info</span>
            </Button>
          </div>
        </div>

        {/* Lead Scoring */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Lead Scoring</h3>
            <Button variant="outline" size="sm">
              <BarChart3 className="h-4 w-4 mr-2" />
              View Scoring Model
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Engagement Score</span>
                <Badge variant="outline">78/100</Badge>
              </div>
              <Progress value={78} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2">
                Based on website visits, email opens, and social engagement
              </p>
            </div>
            
            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Fit Score</span>
                <Badge variant="outline">85/100</Badge>
              </div>
              <Progress value={85} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2">
                Based on company size, vertical, and decision maker status
              </p>
            </div>
            
            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Intent Score</span>
                <Badge variant="outline">65/100</Badge>
              </div>
              <Progress value={65} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2">
                Based on search behavior and content consumption
              </p>
            </div>
          </div>
          
          <div className="p-4 border rounded-lg bg-muted">
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-4 w-4" />
              <span className="font-medium">Overall Lead Score: 76/100</span>
              <Badge variant="default">A-</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              This lead is considered high-priority and ready for immediate outreach
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};