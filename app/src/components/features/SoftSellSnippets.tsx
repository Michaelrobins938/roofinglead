'use client'

import { useEffect, useState } from 'react'
import { EnhancedCard, EnhancedCardHeader, EnhancedCardTitle, EnhancedCardContent, EnhancedButton } from '@/components/ui'
import { Sparkles, Copy, Plus, TrendingUp, MessageSquare, Handshake, Target } from 'lucide-react'
import { toast } from 'sonner'

interface Snippet {
  id: string
  title: string
  category: string
  snippet: string
  kpiImpact: string | null
  usageCount: number
}

const CATEGORY_ICONS = {
  OPENER: MessageSquare,
  OBJECTION_HANDLER: Handshake,
  CLOSE: Target,
  VALUE_PROP: TrendingUp,
}

const CATEGORY_COLORS = {
  OPENER: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  OBJECTION_HANDLER: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  CLOSE: 'bg-teal-500/10 text-teal-500 border-teal-500/20',
  VALUE_PROP: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
}

export function SoftSellSnippets() {
  const [snippets, setSnippets] = useState<Snippet[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')

  useEffect(() => {
    loadSnippets()
  }, [])

  const loadSnippets = async () => {
    try {
      const res = await fetch('/api/script-snippets')
      const data = await res.json()

      if (data.success) {
        setSnippets(data.data)
      }
    } catch (error) {
      console.error('Error loading snippets:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCopySnippet = async (snippet: Snippet) => {
    try {
      await navigator.clipboard.writeText(snippet.snippet)
      toast.success(`Copied: ${snippet.title}`)

      // Increment usage count
      await fetch(`/api/script-snippets/${snippet.id}/use`, { method: 'POST' })

      // Refresh snippets to update usage count
      loadSnippets()
    } catch (error) {
      toast.error('Failed to copy snippet')
    }
  }

  const filteredSnippets = selectedCategory === 'ALL'
    ? snippets
    : snippets.filter(s => s.category === selectedCategory)

  const categories = ['ALL', 'OPENER', 'VALUE_PROP', 'OBJECTION_HANDLER', 'CLOSE']

  if (loading) {
    return (
      <EnhancedCard variant="feature">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Soft-Sell Scripts
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="text-center py-8 text-muted-foreground">Loading snippets...</div>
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
              <Sparkles className="h-5 w-5" />
              Soft-Sell Scripts
            </EnhancedCardTitle>
            <p className="text-sm text-muted-foreground mt-2">
              Lead with their KPI. Lower defenses. Skip the hard pitch.
            </p>
          </div>
          <EnhancedButton variant="gold" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Snippet
          </EnhancedButton>
        </div>
      </EnhancedCardHeader>
      <EnhancedCardContent className="space-y-6">
        {/* Category Filter */}
        <div className="flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all ${
                selectedCategory === cat
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-muted text-muted-foreground border-border hover:bg-muted/70'
              }`}
            >
              {cat.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Snippets List */}
        <div className="space-y-3">
          {filteredSnippets.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No snippets found. Create your first soft-sell script.
            </p>
          ) : (
            filteredSnippets.map((snippet) => {
              const Icon = CATEGORY_ICONS[snippet.category as keyof typeof CATEGORY_ICONS] || MessageSquare
              const colorClass = CATEGORY_COLORS[snippet.category as keyof typeof CATEGORY_COLORS] || 'bg-muted text-foreground'

              return (
                <div
                  key={snippet.id}
                  className="p-4 bg-card border border-border rounded-lg hover:border-primary/30 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      <div className={`p-2 rounded-lg border ${colorClass}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold text-foreground">{snippet.title}</h4>
                        {snippet.kpiImpact && (
                          <p className="text-xs text-teal-500 font-medium mt-1">
                            Impact: {snippet.kpiImpact}
                          </p>
                        )}
                      </div>
                    </div>
                    <EnhancedButton
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopySnippet(snippet)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Copy className="h-3 w-3 mr-1" />
                      Copy
                    </EnhancedButton>
                  </div>

                  <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-md border border-border/50">
                    {snippet.snippet}
                  </p>

                  <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                    <span className="px-2 py-1 bg-muted rounded-full">
                      {snippet.category.replace('_', ' ')}
                    </span>
                    <span>Used {snippet.usageCount} times</span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Quick Tips */}
        <div className="border-t border-border pt-4">
          <h4 className="text-xs font-semibold text-muted-foreground mb-2">SOFT-SELL RULES</h4>
          <ul className="space-y-1 text-xs text-muted-foreground">
            <li>• Appeal to self-interest, not mercy (save time, drive status, produce money)</li>
            <li>• People don't want your thing—they want their problem gone</li>
            <li>• Social proof + curiosity = lateral entry (not direct pitch)</li>
          </ul>
        </div>
      </EnhancedCardContent>
    </EnhancedCard>
  )
}
