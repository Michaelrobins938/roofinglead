'use client'

import { useEffect, useState } from 'react'
import { EnhancedCard, EnhancedCardHeader, EnhancedCardTitle, EnhancedCardContent, EnhancedButton } from '@/components/ui'
import { Calendar, Plus, Eye, EyeOff, MessageCircle, Mail, Minus } from 'lucide-react'
import { format, startOfWeek, addDays, isSameDay } from 'date-fns'
import { toast } from 'sonner'

interface ContentItem {
  id: string
  scheduledAt: string
  content: string
  contentType: string
  channel: string | null
  status: string
  visibility: string
  publishedAt: string | null
}

const CONTENT_TYPES = {
  POST: { label: 'Post', icon: MessageCircle, color: 'bg-blue-500' },
  EMAIL: { label: 'Email', icon: Mail, color: 'bg-purple-500' },
  CALL_CAMPAIGN: { label: 'Call Campaign', icon: MessageCircle, color: 'bg-teal-500' },
  QUIET: { label: 'Quiet Window', icon: Minus, color: 'bg-gray-500' },
}

export function ContentCadence() {
  const [items, setItems] = useState<ContentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }))

  useEffect(() => {
    loadItems()
  }, [weekStart])

  const loadItems = async () => {
    try {
      const res = await fetch(`/api/content-schedule?weekStart=${weekStart.toISOString()}`)
      const data = await res.json()

      if (data.success) {
        setItems(data.data)
      }
    } catch (error) {
      console.error('Error loading content schedule:', error)
    } finally {
      setLoading(false)
    }
  }

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const getItemsForDay = (day: Date) => {
    return items.filter(item => {
      const itemDate = new Date(item.scheduledAt)
      return isSameDay(itemDate, day)
    })
  }

  const getVisibilityIcon = (visibility: string) => {
    return visibility === 'EXTERNAL' ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />
  }

  const getPresenceScore = () => {
    const externalItems = items.filter(i => i.visibility === 'EXTERNAL' && i.contentType !== 'QUIET')
    const quietWindows = items.filter(i => i.contentType === 'QUIET')

    // Ideal: 2-3 high-signal drops + intentional quiet
    if (externalItems.length >= 2 && externalItems.length <= 3 && quietWindows.length >= 2) {
      return { score: 'Optimal', color: 'text-teal-500', message: 'Perfect rhythm. Mystery + presence.' }
    } else if (externalItems.length > 4) {
      return { score: 'Too Loud', color: 'text-red-500', message: 'Reduce frequency. Attention is scarce.' }
    } else if (externalItems.length < 2) {
      return { score: 'Too Quiet', color: 'text-amber-500', message: 'Add 1-2 high-signal drops.' }
    }
    return { score: 'Good', color: 'text-blue-500', message: 'On track. Balance presence/absence.' }
  }

  const presenceMetrics = getPresenceScore()

  if (loading) {
    return (
      <EnhancedCard variant="feature">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Absence/Presence Cadence
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="text-center py-8 text-muted-foreground">Loading schedule...</div>
        </EnhancedCardContent>
      </EnhancedCard>
    )
  }

  return (
    <EnhancedCard variant="feature">
      <EnhancedCardHeader>
        <div className="flex items-center justify-between">
          <div>
            <EnhancedCardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Absence/Presence Cadence
            </EnhancedCardTitle>
            <p className="text-sm text-muted-foreground mt-2">
              Alternate presence (launches) with absence (quiet build). Stay interesting.
            </p>
          </div>
          <EnhancedButton variant="gold" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Schedule
          </EnhancedButton>
        </div>
      </EnhancedCardHeader>
      <EnhancedCardContent className="space-y-6">
        {/* Presence Score */}
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <div>
            <p className="text-sm font-medium text-muted-foreground">This Week's Rhythm</p>
            <p className={`text-2xl font-bold ${presenceMetrics.color}`}>
              {presenceMetrics.score}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">{presenceMetrics.message}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Target: 2-3 signals + quiet windows
            </p>
          </div>
        </div>

        {/* Week Navigation */}
        <div className="flex items-center justify-between">
          <EnhancedButton
            variant="outline"
            size="sm"
            onClick={() => setWeekStart(addDays(weekStart, -7))}
          >
            ← Prev
          </EnhancedButton>
          <p className="text-sm font-medium">
            {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
          </p>
          <EnhancedButton
            variant="outline"
            size="sm"
            onClick={() => setWeekStart(addDays(weekStart, 7))}
          >
            Next →
          </EnhancedButton>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((day, idx) => {
            const dayItems = getItemsForDay(day)
            const isToday = isSameDay(day, new Date())

            return (
              <div
                key={idx}
                className={`p-3 border rounded-lg min-h-[120px] ${
                  isToday ? 'border-primary bg-primary/5' : 'border-border bg-card'
                }`}
              >
                <div className="text-center mb-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    {format(day, 'EEE')}
                  </p>
                  <p className={`text-lg font-bold ${isToday ? 'text-primary' : 'text-foreground'}`}>
                    {format(day, 'd')}
                  </p>
                </div>

                <div className="space-y-1">
                  {dayItems.map((item) => {
                    const typeInfo = CONTENT_TYPES[item.contentType as keyof typeof CONTENT_TYPES]
                    const Icon = typeInfo?.icon || MessageCircle

                    return (
                      <div
                        key={item.id}
                        className={`p-2 rounded text-xs text-white ${typeInfo?.color || 'bg-gray-500'}`}
                      >
                        <div className="flex items-center gap-1 mb-1">
                          <Icon className="h-3 w-3" />
                          {getVisibilityIcon(item.visibility)}
                        </div>
                        <p className="truncate font-medium">{typeInfo?.label || item.contentType}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        {/* Legend */}
        <div className="border-t border-border pt-4">
          <h4 className="text-xs font-semibold text-muted-foreground mb-2">STRATEGY</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Eye className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">External (public)</span>
            </div>
            <div className="flex items-center gap-2">
              <EyeOff className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">Internal only</span>
            </div>
          </div>
          <ul className="space-y-1 text-xs text-muted-foreground mt-3">
            <li>• Attention is currency—alternate spikes with silence</li>
            <li>• Over-posting = stale. Quiet build + loud launch = interesting</li>
            <li>• Stop posting wallpaper. Ship outcomes, not noise.</li>
          </ul>
        </div>
      </EnhancedCardContent>
    </EnhancedCard>
  )
}
