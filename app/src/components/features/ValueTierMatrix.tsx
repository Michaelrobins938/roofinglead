'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Search, 
  Filter, 
  Phone, 
  DollarSign, 
  Target, 
  MessageSquare, 
  Mic,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff
} from 'lucide-react'

// Import the full dataset from CSV
import { valueTierData, ValueTierBusiness } from './valueTierData'

const tierColors = {
  Core: 'bg-blue-100 text-blue-800 border-blue-200',
  Pro: 'bg-gold-100 text-gold-800 border-gold-200',
  Enterprise: 'bg-purple-100 text-purple-800 border-purple-200'
}

const tierIcons = {
  Core: '🔧',
  Pro: '⭐',
  Enterprise: '🏢'
}

interface ValueTierMatrixProps {
  onSelectBusiness?: (business: ValueTierBusiness) => void
  className?: string
}

export function ValueTierMatrix({ onSelectBusiness, className }: ValueTierMatrixProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTier, setSelectedTier] = useState<string>('all')
  const [expandedBusiness, setExpandedBusiness] = useState<string | null>(null)
  const [showVoicemail, setShowVoicemail] = useState<Record<string, boolean>>({})
  const [showSms, setShowSms] = useState<Record<string, boolean>>({})

  const filteredBusinesses = valueTierData.filter(business => {
    const matchesSearch = business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         business.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         business.vertical.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesTier = selectedTier === 'all' || business.tier === selectedTier
    return matchesSearch && matchesTier
  })

  const toggleVoicemail = (businessId: string) => {
    setShowVoicemail(prev => ({
      ...prev,
      [businessId]: !prev[businessId]
    }))
  }

  const toggleSms = (businessId: string) => {
    setShowSms(prev => ({
      ...prev,
      [businessId]: !prev[businessId]
    }))
  }

  const toggleExpanded = (businessId: string) => {
    setExpandedBusiness(expandedBusiness === businessId ? null : businessId)
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Forsythe Value Tier Matrix</h2>
          <p className="text-muted-foreground">Today's Call List - Same engine, different trim</p>
        </div>
        <Badge variant="outline" className="text-sm">
          {filteredBusinesses.length} businesses
        </Badge>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search businesses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['all', 'Core', 'Pro', 'Enterprise'].map((tier) => (
                <Button
                  key={tier}
                  variant={selectedTier === tier ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTier(tier)}
                >
                  {tier === 'all' ? 'All Tiers' : tier}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Business List */}
      <div className="space-y-4">
        {filteredBusinesses.map((business) => (
          <Card key={business.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="text-2xl">{tierIcons[business.tier]}</span>
                    <div>
                      <h3 className="text-lg font-semibold">{business.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {business.location} • {business.vertical}
                      </p>
                    </div>
                    <Badge className={tierColors[business.tier]}>
                      {business.tier}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground mb-4">
                    <div>
                      <p><strong>Phone:</strong> {business.phone}</p>
                      <p><strong>Price Range:</strong> {business.priceRange}</p>
                    </div>
                    <div>
                      <p><strong>Hook:</strong> {business.hook}</p>
                      <p><strong>KPIs:</strong> {business.kpis}</p>
                    </div>
                  </div>

                  {/* Offer Highlights */}
                  <div className="mb-4">
                    <p className="text-sm font-medium text-muted-foreground mb-1">Offer Highlights:</p>
                    <p className="text-sm">{business.offerHighlights}</p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleExpanded(business.id)}
                    >
                      {expandedBusiness === business.id ? (
                        <>
                          <ChevronUp className="h-4 w-4 mr-1" />
                          Less
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4 mr-1" />
                          More
                        </>
                      )}
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleVoicemail(business.id)}
                    >
                      <Mic className="h-4 w-4 mr-1" />
                      {showVoicemail[business.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleSms(business.id)}
                    >
                      <MessageSquare className="h-4 w-4 mr-1" />
                      {showSms[business.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>

                    {onSelectBusiness && (
                      <Button
                        size="sm"
                        onClick={() => onSelectBusiness(business)}
                      >
                        <Target className="h-4 w-4 mr-1" />
                        Use This
                      </Button>
                    )}
                  </div>

                  {/* Expanded Content */}
                  {expandedBusiness === business.id && (
                    <div className="mt-4 pt-4 border-t space-y-4">
                      {/* Voicemail Script */}
                      {showVoicemail[business.id] && (
                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center">
                            <Mic className="h-4 w-4 mr-1" />
                            Voicemail Script
                          </h4>
                          <div className="bg-muted p-3 rounded-lg">
                            <p className="text-sm whitespace-pre-wrap">{business.voicemail}</p>
                          </div>
                        </div>
                      )}

                      {/* SMS Script */}
                      {showSms[business.id] && (
                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center">
                            <MessageSquare className="h-4 w-4 mr-1" />
                            SMS Script
                          </h4>
                          <div className="bg-muted p-3 rounded-lg">
                            <p className="text-sm whitespace-pre-wrap">{business.sms}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredBusinesses.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No businesses found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search terms or tier filter
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
