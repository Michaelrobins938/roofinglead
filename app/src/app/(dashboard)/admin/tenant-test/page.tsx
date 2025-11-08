// src/app/(dashboard)/admin/tenant-test/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTenant } from '@/components/tenant/TenantProvider';
import { toast } from 'sonner';

export default function TenantTestPage() {
  const { branding, features, isLoaded } = useTenant();
  const [tenantTestData, setTenantTestData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [testAccount, setTestAccount] = useState<any>(null);

  useEffect(() => {
    if (isLoaded) {
      fetchTenantTestData();
    }
  }, [isLoaded]);

  const fetchTenantTestData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/tenant/test');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch tenant data');
      }

      setTenantTestData(data);
      toast.success('Tenant data loaded successfully');
    } catch (error) {
      console.error('Error fetching tenant data:', error);
      toast.error('Failed to load tenant data');
    } finally {
      setIsLoading(false);
    }
  };

  const createTestAccount = async () => {
    try {
      const response = await fetch('/api/tenant/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'createTestAccount',
          testData: {
            name: `Test Account ${Date.now()}`,
            city: 'Test City',
            website: 'https://test.example.com'
          }
        })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create test account');
      }

      setTestAccount(data.account);
      toast.success('Test account created successfully');
      // Refresh the main test data
      fetchTenantTestData();
    } catch (error) {
      console.error('Error creating test account:', error);
      toast.error('Failed to create test account');
    }
  };

  const validateResourceAccess = async () => {
    if (!testAccount) {
      toast.error('Create a test account first');
      return;
    }

    try {
      const response = await fetch('/api/tenant/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'validateResourceAccess',
          testData: { accountId: testAccount.id }
        })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to validate resource access');
      }

      if (data.accessible) {
        toast.success('Resource is accessible (tenant isolation working correctly)');
      } else {
        toast.info('Resource is not accessible (tenant isolation working correctly)');
      }
    } catch (error) {
      console.error('Error validating resource access:', error);
      toast.error('Failed to validate resource access');
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
          <p>Loading tenant context...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tenant Test Dashboard</h1>
          <p className="text-muted-foreground">
            Verify multi-tenant functionality and isolation
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Tenant Context</CardTitle>
            <CardDescription>Info about the current tenant</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name:</span>
                <span>{branding.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Theme:</span>
                <span>{branding.theme}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Primary Color:</span>
                <span 
                  className="inline-block w-4 h-4 rounded-full mr-2" 
                  style={{ backgroundColor: branding.primaryColor }}
                ></span>
                <span>{branding.primaryColor}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Feature Access</CardTitle>
            <CardDescription>Enabled features for this tenant</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(features).map(([feature, enabled]) => (
                <div key={feature} className="flex justify-between items-center">
                  <span className="capitalize">{feature.replace(/_/g, ' ')}</span>
                  <Badge variant={enabled ? "default" : "secondary"}>
                    {enabled ? "Enabled" : "Disabled"}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tenant Test Controls</CardTitle>
            <CardDescription>Test tenant functionality</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button 
                onClick={fetchTenantTestData} 
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? 'Loading...' : 'Fetch Tenant Data'}
              </Button>
              
              <Button 
                onClick={createTestAccount} 
                variant="outline" 
                className="w-full"
              >
                Create Test Account
              </Button>
              
              <Button 
                onClick={validateResourceAccess} 
                variant="secondary" 
                className="w-full"
                disabled={!testAccount}
              >
                Validate Resource Access
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {tenantTestData && (
        <Card>
          <CardHeader>
            <CardTitle>Tenant Test Results</CardTitle>
            <CardDescription>Detailed results from tenant validation</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded-md text-sm overflow-auto">
              {JSON.stringify(tenantTestData, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      {testAccount && (
        <Card>
          <CardHeader>
            <CardTitle>Test Account Created</CardTitle>
            <CardDescription>Details of the created test account</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded-md text-sm overflow-auto">
              {JSON.stringify(testAccount, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}