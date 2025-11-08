// src/components/dashboard/EnhancedPipeline.tsx

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DollarSign, TrendingUp, Target, Calendar } from 'lucide-react';

export const EnhancedPipeline = () => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Enhanced Pipeline</CardTitle>
        <TrendingUp className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">$124,593</div>
        <p className="text-xs text-muted-foreground">+18.2% from last month</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="bg-muted p-2 rounded text-center">
            <div className="text-lg font-bold">24</div>
            <div className="text-xs">New Leads</div>
          </div>
          <div className="bg-muted p-2 rounded text-center">
            <div className="text-lg font-bold">8</div>
            <div className="text-xs">Active Deals</div>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span>New</span>
            <span>6</span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full" style={{ width: '40%' }}></div>
          </div>
          
          <div className="flex justify-between text-sm">
            <span>Qualified</span>
            <span>3</span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div className="bg-green-600 h-2 rounded-full" style={{ width: '20%' }}></div>
          </div>
          
          <div className="flex justify-between text-sm">
            <span>Pending</span>
            <span>15</span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '60%' }}></div>
          </div>
        </div>
        <Button variant="outline" className="w-full mt-4">
          View Pipeline
        </Button>
      </CardContent>
    </Card>
  );
};