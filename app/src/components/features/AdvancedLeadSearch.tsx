// src/components/features/AdvancedLeadSearch.tsx

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Search,
  Filter,
  SlidersHorizontal,
  Download,
  Upload,
  Plus,
  Copy,
  Trash2,
  Eye,
  Target,
  Calendar,
  Mail
} from 'lucide-react';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface AdvancedLeadSearchProps {
  onSearch: (query: string) => void;
  onFilter: (filters: any) => void;
}

export const AdvancedLeadSearch = ({ onSearch, onFilter }: AdvancedLeadSearchProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    source: '',
    vertical: '',
    dateRange: { start: '', end: '' }
  });

  const handleSearch = () => {
    onSearch(searchQuery);
  };

  const handleApplyFilters = () => {
    onFilter(filters);
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      priority: '',
      source: '',
      vertical: '',
      dateRange: { start: '', end: '' }
    });
    onFilter({}); // Clear all filters
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Advanced Lead Search & Filter
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search leads by name, company, email, phone, etc..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-24"
            />
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal className="h-4 w-4 mr-1" />
                Filters
              </Button>
              <Button size="sm" onClick={handleSearch}>
                Search
              </Button>
            </div>
          </div>

          {/* Filter Bar */}
          {showFilters && (
            <div className="p-4 border rounded-lg space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Status</label>
                  <Select value={filters.status} onValueChange={(value) => setFilters({...filters, status: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Statuses</SelectItem>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="contacted">Contacted</SelectItem>
                      <SelectItem value="qualified">Qualified</SelectItem>
                      <SelectItem value="demo-booked">Demo Booked</SelectItem>
                      <SelectItem value="closed-won">Closed Won</SelectItem>
                      <SelectItem value="closed-lost">Closed Lost</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Priority</label>
                  <Select value={filters.priority} onValueChange={(value) => setFilters({...filters, priority: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Priorities" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Priorities</SelectItem>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="A">A</SelectItem>
                      <SelectItem value="B+">B+</SelectItem>
                      <SelectItem value="B">B</SelectItem>
                      <SelectItem value="C">C</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Source</label>
                  <Select value={filters.source} onValueChange={(value) => setFilters({...filters, source: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Sources" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Sources</SelectItem>
                      <SelectItem value="indeed">Indeed</SelectItem>
                      <SelectItem value="prioritized-targets">Prioritized Targets</SelectItem>
                      <SelectItem value="referral">Referral</SelectItem>
                      <SelectItem value="cold-outreach">Cold Outreach</SelectItem>
                      <SelectItem value="website">Website</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Vertical</label>
                  <Select value={filters.vertical} onValueChange={(value) => setFilters({...filters, vertical: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Verticals" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Verticals</SelectItem>
                      <SelectItem value="technology">Technology</SelectItem>
                      <SelectItem value="healthcare">Healthcare</SelectItem>
                      <SelectItem value="finance">Finance</SelectItem>
                      <SelectItem value="retail">Retail</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="legal">Legal</SelectItem>
                      <SelectItem value="automotive">Automotive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Date Range</label>
                  <div className="flex gap-2">
                    <Input 
                      type="date" 
                      value={filters.dateRange.start}
                      onChange={(e) => setFilters({
                        ...filters, 
                        dateRange: { ...filters.dateRange, start: e.target.value }
                      })}
                      placeholder="Start"
                    />
                    <Input 
                      type="date" 
                      value={filters.dateRange.end}
                      onChange={(e) => setFilters({
                        ...filters, 
                        dateRange: { ...filters.dateRange, end: e.target.value }
                      })}
                      placeholder="End"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={clearFilters}>Clear</Button>
                <Button onClick={handleApplyFilters}>Apply Filters</Button>
              </div>
            </div>
          )}

          {/* Saved Searches */}
          <div>
            <h3 className="text-sm font-medium mb-2">Saved Searches</h3>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="cursor-pointer">
                <Target className="h-3 w-3 mr-1" />
                Hot Leads
              </Badge>
              <Badge variant="outline" className="cursor-pointer">
                <Calendar className="h-3 w-3 mr-1" />
                Recent Leads
              </Badge>
              <Badge variant="outline" className="cursor-pointer">
                <Mail className="h-3 w-3 mr-1" />
                Uncontacted
              </Badge>
              <Button variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Save Search
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};