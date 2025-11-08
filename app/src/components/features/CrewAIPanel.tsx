'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  TrendingUp, 
  Search, 
  FileText, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  Bot,
  Sparkles,
  Copy,
  Download
} from 'lucide-react';
import { crewAIClient, CrewInfo } from '@/lib/crewai-client';

interface CrewAIPanelProps {
  accountId?: string;
  accountName?: string;
}

export function CrewAIPanel({ accountId, accountName }: CrewAIPanelProps) {
  const [crews, setCrews] = useState<CrewInfo[]>([]);
  const [selectedCrew, setSelectedCrew] = useState<string>('');
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [available, setAvailable] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Simple toast function using console for now
  const showToast = (title: string, description?: string, variant: 'default' | 'destructive' = 'default') => {
    if (variant === 'destructive') {
      console.error(`[Error] ${title}`, description || '');
    } else {
      console.log(`[Success] ${title}`, description || '');
    }
  };

  useEffect(() => {
    checkAvailability();
    loadCrews();
  }, []);

  useEffect(() => {
    // Reset inputs when crew changes
    if (selectedCrew) {
      const crew = crews.find(c => c.id === selectedCrew);
      if (crew) {
        const newInputs: Record<string, string> = {};
        crew.inputs.forEach(input => {
          // Set default values based on input name
          if (input === 'account_id' && accountId) {
            newInputs[input] = accountId;
          } else if (input === 'account_name' && accountName) {
            newInputs[input] = accountName;
          } else {
            newInputs[input] = '';
          }
        });
        setInputs(newInputs);
      }
    }
  }, [selectedCrew, crews, accountId, accountName]);

  const checkAvailability = async () => {
    try {
      const isAvailable = await crewAIClient.isAvailable();
      setAvailable(isAvailable);
      // Remove toast notification to reduce console noise during startup
      // The visual "Offline" badge is sufficient indication
    } catch (error) {
      // Silently handle connection errors during startup
      setAvailable(false);
    }
  };

  const loadCrews = async () => {
    try {
      const crewList = await crewAIClient.listCrews();
      setCrews(crewList);
      if (crewList.length > 0 && !selectedCrew) {
        setSelectedCrew(crewList[0].id);
      }
    } catch (error) {
      // Silently handle crew loading errors during service startup
      setCrews([]);
    }
  };

  const handleRunCrew = async () => {
    if (!selectedCrew) {
      showToast('No Crew Selected', 'Please select a crew to run.', 'destructive');
      return;
    }

    // Validate inputs
    const crew = crews.find(c => c.id === selectedCrew);
    if (crew) {
      const missingInputs = crew.inputs.filter(input => !inputs[input]?.trim());
      if (missingInputs.length > 0) {
        showToast('Missing Inputs', `Please fill in: ${missingInputs.join(', ')}`, 'destructive');
        return;
      }
    }

    setLoading(true);
    setResult('');
    setCopied(false);

    try {
      const response = await crewAIClient.runCrew({
        crew_type: selectedCrew,
        inputs: inputs,
      });

      if (response.success && response.result) {
        setResult(response.result);
        showToast('Crew Executed Successfully', 'The crew has completed its analysis.');
      } else {
        throw new Error(response.error || 'Unknown error');
      }
    } catch (error: any) {
      console.error('Error running crew:', error);
      showToast('Error', error.message || 'Failed to run crew. Please check the service.', 'destructive');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyResult = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      setCopied(true);
      showToast('Copied', 'Result copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadResult = () => {
    if (result) {
      const blob = new Blob([result], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `crew-result-${selectedCrew}-${new Date().toISOString()}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Downloaded', 'Result downloaded successfully.');
    }
  };

  const getCrewIcon = (crewId: string) => {
    switch (crewId) {
      case 'support_analysis':
        return <Users className="h-5 w-5" />;
      case 'sales_analysis':
        return <TrendingUp className="h-5 w-5" />;
      case 'account_research':
        return <Search className="h-5 w-5" />;
      default:
        return <Bot className="h-5 w-5" />;
    }
  };

  const selectedCrewInfo = crews.find(c => c.id === selectedCrew);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Bot className="h-6 w-6" />
            CrewAI Multi-Agent System
          </h2>
          <p className="text-muted-foreground">
            Collaborative AI agents working together to analyze and create reports
          </p>
        </div>
        <Badge variant={available ? "default" : "destructive"}>
          {available ? "Online" : "Offline"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel: Crew Selection & Inputs */}
        <Card>
          <CardHeader>
            <CardTitle>Configure Crew</CardTitle>
            <CardDescription>
              Select a crew and provide the required inputs
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Crew Selection */}
            <div className="space-y-2">
              <Label>Select Crew</Label>
              <Select
                value={selectedCrew}
                onValueChange={setSelectedCrew}
                disabled={!available || loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a crew..." />
                </SelectTrigger>
                <SelectContent>
                  {crews.map((crew) => (
                    <SelectItem key={crew.id} value={crew.id}>
                      <div className="flex items-center gap-2">
                        {getCrewIcon(crew.id)}
                        <div>
                          <div className="font-medium">{crew.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {crew.description}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Crew Description */}
            {selectedCrewInfo && (
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-start gap-3">
                  {getCrewIcon(selectedCrew)}
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{selectedCrewInfo.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {selectedCrewInfo.description}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Input Fields */}
            {selectedCrewInfo && selectedCrewInfo.inputs.length > 0 && (
              <div className="space-y-4">
                <Label>Required Inputs</Label>
                {selectedCrewInfo.inputs.map((input) => (
                  <div key={input} className="space-y-2">
                    <Label htmlFor={input} className="capitalize">
                      {input.replace(/_/g, ' ')}
                    </Label>
                    {input === 'data_query' || input.includes('description') || input.includes('query') ? (
                      <Textarea
                        id={input}
                        value={inputs[input] || ''}
                        onChange={(e) => setInputs({ ...inputs, [input]: e.target.value })}
                        placeholder={`Enter ${input.replace(/_/g, ' ')}...`}
                        disabled={loading}
                        rows={3}
                      />
                    ) : (
                      <Input
                        id={input}
                        value={inputs[input] || ''}
                        onChange={(e) => setInputs({ ...inputs, [input]: e.target.value })}
                        placeholder={`Enter ${input.replace(/_/g, ' ')}...`}
                        disabled={loading}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Run Button */}
            <Button
              onClick={handleRunCrew}
              disabled={!available || loading || !selectedCrew}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Running Crew...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Run Crew
                </>
              )}
            </Button>

            {!available && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-destructive">
                      CrewAI Service Not Available
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Please start the Python CrewAI service on port 8001
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Panel: Results */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Results</CardTitle>
                <CardDescription>
                  View the crew's analysis and recommendations
                </CardDescription>
              </div>
              {result && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopyResult}
                  >
                    {copied ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadResult}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                <p className="text-sm text-muted-foreground">
                  Crew is working... This may take 30-90 seconds
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Multiple agents are collaborating to analyze and create reports
                </p>
              </div>
            ) : result ? (
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="font-semibold">Crew Execution Complete</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {selectedCrewInfo?.name} crew has finished its analysis
                  </p>
                </div>
                <div className="border rounded-lg p-4 max-h-[600px] overflow-y-auto">
                  <pre className="text-sm whitespace-pre-wrap font-sans">
                    {result}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-sm font-medium mb-2">No Results Yet</p>
                <p className="text-xs text-muted-foreground">
                  Select a crew, provide inputs, and run to see results here
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Available Crews Info */}
      <Card>
        <CardHeader>
          <CardTitle>Available Crews</CardTitle>
          <CardDescription>
            Learn about each crew's capabilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {crews.map((crew) => (
              <div
                key={crew.id}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedCrew === crew.id
                    ? 'border-primary bg-primary/5'
                    : 'hover:bg-muted/50'
                }`}
                onClick={() => setSelectedCrew(crew.id)}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    selectedCrew === crew.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}>
                    {getCrewIcon(crew.id)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{crew.name}</h3>
                    <p className="text-xs text-muted-foreground mb-2">
                      {crew.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {crew.inputs.map((input) => (
                        <Badge key={input} variant="outline" className="text-xs">
                          {input.replace(/_/g, ' ')}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

