'use client'

import { useEffect, useState } from 'react'
import { EnhancedCard, EnhancedCardHeader, EnhancedCardTitle, EnhancedCardContent, EnhancedButton } from '@/components/ui'
import { Award, CheckCircle2, TrendingUp, Users, Lightbulb } from 'lucide-react'
import { toast } from 'sonner'

interface PostMortem {
  id: string
  dealId: string
  ownerId: string
  sponsorCredit: string | null
  teamCredit: string | null
  outcome: string
  lessonsLearned: string | null
  createdAt: string
  deal?: {
    account: { name: string }
    amount: number | null
  }
}

export function CreditRouter() {
  const [postMortems, setPostMortems] = useState<PostMortem[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    loadPostMortems()
  }, [])

  const loadPostMortems = async () => {
    try {
      const res = await fetch('/api/post-mortems')
      const data = await res.json()

      if (data.success) {
        setPostMortems(data.data)
      }
    } catch (error) {
      console.error('Error loading post-mortems:', error)
    } finally {
      setLoading(false)
    }
  }

  const getOutcomeColor = (outcome: string) => {
    if (outcome === 'WON') return 'text-teal-500 bg-teal-500/10 border-teal-500/20'
    if (outcome === 'LOST') return 'text-red-500 bg-red-500/10 border-red-500/20'
    return 'text-amber-500 bg-amber-500/10 border-amber-500/20'
  }

  if (loading) {
    return (
      <EnhancedCard variant="feature">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Credit Router
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="text-center py-8 text-muted-foreground">Loading post-mortems...</div>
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
              <Award className="h-5 w-5" />
              Credit Router (Manage Up)
            </EnhancedCardTitle>
            <p className="text-sm text-muted-foreground mt-2">
              Do great work. Let leaders own the room. Credit calibrated, not invisible.
            </p>
          </div>
          <EnhancedButton variant="gold" size="sm" onClick={() => setShowForm(true)}>
            New Post-Mortem
          </EnhancedButton>
        </div>
      </EnhancedCardHeader>
      <EnhancedCardContent className="space-y-6">
        {/* Post-Mortem Template Guide */}
        <div className="p-4 bg-gradient-to-br from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-lg">
          <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
            <Lightbulb className="h-4 w-4 text-purple-500" />
            Post-Mortem Template (Manage Up Strategy)
          </h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div>
              <p className="font-medium text-foreground">1. Sponsor Credit (First)</p>
              <p className="text-xs">Name the leader/sponsor who enabled this win. Credit them publicly.</p>
            </div>
            <div>
              <p className="font-medium text-foreground">2. Team Credit (Second)</p>
              <p className="text-xs">Highlight team members who contributed. Share the win.</p>
            </div>
            <div>
              <p className="font-medium text-foreground">3. Outcome Summary</p>
              <p className="text-xs">What happened? Why did it win/lose?</p>
            </div>
            <div>
              <p className="font-medium text-foreground">4. Lessons Learned</p>
              <p className="text-xs">What would we do differently? What patterns emerged?</p>
            </div>
          </div>
        </div>

        {/* Recent Post-Mortems */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Recent Post-Mortems</h3>
          {postMortems.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No post-mortems yet. Create your first deal review.
            </p>
          ) : (
            postMortems.map((pm) => (
              <div
                key={pm.id}
                className="p-4 bg-card border border-border rounded-lg hover:border-primary/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-foreground">
                      {pm.deal?.account.name || `Deal ${pm.dealId.slice(0, 8)}`}
                    </h4>
                    {pm.deal?.amount && (
                      <p className="text-xs text-muted-foreground">
                        ${pm.deal.amount.toLocaleString()} deal
                      </p>
                    )}
                  </div>
                  <span
                    className={`px-3 py-1 text-xs font-medium rounded-full border ${getOutcomeColor(
                      pm.outcome
                    )}`}
                  >
                    {pm.outcome}
                  </span>
                </div>

                {pm.sponsorCredit && (
                  <div className="mb-2 flex items-start gap-2">
                    <Award className="h-4 w-4 text-gold mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Sponsor Credit</p>
                      <p className="text-sm text-foreground">{pm.sponsorCredit}</p>
                    </div>
                  </div>
                )}

                {pm.teamCredit && (
                  <div className="mb-2 flex items-start gap-2">
                    <Users className="h-4 w-4 text-blue-500 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Team Credit</p>
                      <p className="text-sm text-foreground">{pm.teamCredit}</p>
                    </div>
                  </div>
                )}

                {pm.lessonsLearned && (
                  <div className="mt-3 p-3 bg-muted/30 rounded-md border border-border/50">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Lessons Learned</p>
                    <p className="text-sm text-foreground">{pm.lessonsLearned}</p>
                  </div>
                )}

                <p className="text-xs text-muted-foreground mt-2">
                  {new Date(pm.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Managing Up Rules */}
        <div className="border-t border-border pt-4">
          <h4 className="text-xs font-semibold text-muted-foreground mb-2">MANAGING UP PROTOCOL</h4>
          <ul className="space-y-1 text-xs text-muted-foreground">
            <li>• Do great work → let leaders own the room → keep credit calibrated</li>
            <li>• Never outshine the master (usually). Politics handled, momentum intact.</li>
            <li>• Sponsor first, team second, lessons last. Order matters.</li>
          </ul>
        </div>
      </EnhancedCardContent>
    </EnhancedCard>
  )
}
