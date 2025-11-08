'use client'

import { useEffect, useState } from 'react'
import { EnhancedCard, EnhancedCardHeader, EnhancedCardTitle, EnhancedCardContent, EnhancedButton } from '@/components/ui'
import { Eye, EyeOff, Lock, Unlock, Calendar, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'

interface RoadmapItem {
  id: string
  title: string
  theme: string
  visibility: string
  jiraEpic: string | null
  status: string
  quarter: string | null
  createdAt: string
}

const STATUS_COLORS = {
  PLANNED: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  IN_PROGRESS: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  SHIPPED: 'bg-teal-500/10 text-teal-500 border-teal-500/20',
}

export function RivalFogger() {
  const [items, setItems] = useState<RoadmapItem[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'ALL' | 'INTERNAL' | 'EXTERNAL'>('ALL')

  useEffect(() => {
    loadItems()
  }, [])

  const loadItems = async () => {
    try {
      const res = await fetch('/api/roadmap-items')
      const data = await res.json()

      if (data.success) {
        setItems(data.data)
      }
    } catch (error) {
      console.error('Error loading roadmap items:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleVisibility = async (item: RoadmapItem) => {
    try {
      const newVisibility = item.visibility === 'EXTERNAL' ? 'INTERNAL' : 'EXTERNAL'

      const res = await fetch(`/api/roadmap-items/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visibility: newVisibility }),
      })

      const data = await res.json()

      if (data.success) {
        toast.success(`Now ${newVisibility.toLowerCase()}`)
        loadItems()
      }
    } catch (error) {
      toast.error('Failed to update visibility')
    }
  }

  const filteredItems = view === 'ALL'
    ? items
    : items.filter(i => i.visibility === view)

  const externalCount = items.filter(i => i.visibility === 'EXTERNAL').length
  const internalCount = items.filter(i => i.visibility === 'INTERNAL').length

  if (loading) {
    return (
      <EnhancedCard variant="feature">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Rival Fogger (Roadmap Visibility)
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="text-center py-8 text-muted-foreground">Loading roadmap...</div>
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
              <Lock className="h-5 w-5" />
              Rival Fogger (Roadmap Visibility)
            </EnhancedCardTitle>
            <p className="text-sm text-muted-foreground mt-2">
              External: themes only. Internal: real Jira epics. Keep rivals guessing.
            </p>
          </div>
          <EnhancedButton variant="gold" size="sm">
            Add Item
          </EnhancedButton>
        </div>
      </EnhancedCardHeader>
      <EnhancedCardContent className="space-y-6">
        {/* Strategy Guide */}
        <div className="p-4 bg-gradient-to-br from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-lg">
          <h3 className="text-sm font-semibold mb-2">Formlessness Strategy</h3>
          <div className="space-y-2 text-xs text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">Internal:</span> Crystal transparency.
              Publish intents, ship outcomes, real epics.
            </p>
            <p>
              <span className="font-medium text-foreground">External:</span> Mystery. Show themes,
              not commits. Rigid = predictable = stale.
            </p>
            <p className="text-teal-500 font-medium">
              Adapt tactics fast. Keep brand vision stable. Formlessness wins.
            </p>
          </div>
        </div>

        {/* View Toggle & Stats */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setView('ALL')}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all ${
                view === 'ALL'
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-muted text-muted-foreground border-border hover:bg-muted/70'
              }`}
            >
              All ({items.length})
            </button>
            <button
              onClick={() => setView('INTERNAL')}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all ${
                view === 'INTERNAL'
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-muted text-muted-foreground border-border hover:bg-muted/70'
              }`}
            >
              <EyeOff className="h-3 w-3 inline mr-1" />
              Internal ({internalCount})
            </button>
            <button
              onClick={() => setView('EXTERNAL')}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all ${
                view === 'EXTERNAL'
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-muted text-muted-foreground border-border hover:bg-muted/70'
              }`}
            >
              <Eye className="h-3 w-3 inline mr-1" />
              External ({externalCount})
            </button>
          </div>
        </div>

        {/* Roadmap Items */}
        <div className="space-y-3">
          {filteredItems.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No roadmap items yet. Add your first strategic initiative.
            </p>
          ) : (
            filteredItems.map((item) => {
              const statusColor = STATUS_COLORS[item.status as keyof typeof STATUS_COLORS] || 'bg-muted'

              return (
                <div
                  key={item.id}
                  className="p-4 bg-card border border-border rounded-lg hover:border-primary/30 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="text-sm font-semibold text-foreground">{item.title}</h4>
                        {item.visibility === 'EXTERNAL' ? (
                          <Eye className="h-3 w-3 text-teal-500" />
                        ) : (
                          <EyeOff className="h-3 w-3 text-muted-foreground" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        Theme: {item.theme}
                      </p>
                      {item.jiraEpic && item.visibility === 'INTERNAL' && (
                        <a
                          href={item.jiraEpic}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-500 hover:underline flex items-center gap-1"
                        >
                          View Epic <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 text-xs font-medium rounded-full border ${statusColor}`}>
                        {item.status.replace('_', ' ')}
                      </span>
                      <EnhancedButton
                        variant="outline"
                        size="sm"
                        onClick={() => toggleVisibility(item)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        {item.visibility === 'EXTERNAL' ? (
                          <>
                            <Lock className="h-3 w-3 mr-1" />
                            Hide
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3 w-3 mr-1" />
                            Publish
                          </>
                        )}
                      </EnhancedButton>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    {item.quarter && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{item.quarter}</span>
                      </div>
                    )}
                    <span className={`px-2 py-1 rounded-full ${
                      item.visibility === 'EXTERNAL'
                        ? 'bg-teal-500/10 text-teal-500'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {item.visibility}
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Formlessness Rules */}
        <div className="border-t border-border pt-4">
          <h4 className="text-xs font-semibold text-muted-foreground mb-2">FORMLESSNESS PROTOCOL</h4>
          <ul className="space-y-1 text-xs text-muted-foreground">
            <li>• Transparency is internal. Mystery is external.</li>
            <li>• External roadmap = themes. Internal roadmap = real Jira epics.</li>
            <li>• Formlessness wins. Adapt fast, keep rivals guessing.</li>
            <li>• "Controversy" must be tasteful edge, not self-harm.</li>
          </ul>
        </div>
      </EnhancedCardContent>
    </EnhancedCard>
  )
}
