'use client'

import { Zap, Sparkles } from 'lucide-react'
import { EnhancedCard, EnhancedCardHeader, EnhancedCardTitle, EnhancedCardContent } from '@/components/ui/enhanced-card'
import { TalkListenMeter } from '@/components/features/TalkListenMeter'
import { SoftSellSnippets } from '@/components/features/SoftSellSnippets'
import { ContentCadence } from '@/components/features/ContentCadence'
import { CreditRouter } from '@/components/features/CreditRouter'
import { ReputationScorecard } from '@/components/features/ReputationScorecard'
import { RivalFogger } from '@/components/features/RivalFogger'

export default function PowerToolsPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Zap className="h-8 w-8 text-gold" />
          Power Tools
        </h1>
        <p className="text-muted-foreground mt-2">
          Strategic power moves from Robert Greene. Power → Ops. No-fluff execution.
        </p>
      </div>

      {/* Executive Brief */}
      <EnhancedCard variant="feature" className="gradient-gold border-gold/20">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2 text-foreground">
            <Sparkles className="h-5 w-5" />
            Executive Brief (Power → Ops)
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div>
                <p className="font-semibold text-foreground">Transparency is internal, mystery is external.</p>
                <p className="text-muted-foreground text-xs">Be crystal with your team; keep rivals guessing.</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Silence ≠ weakness; it's leverage.</p>
                <p className="text-muted-foreground text-xs">Talk less. When you speak, it lands.</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Formlessness wins.</p>
                <p className="text-muted-foreground text-xs">Adapt tactics fast; keep brand vision stable.</p>
              </div>
            </div>
            <div className="space-y-2">
              <div>
                <p className="font-semibold text-foreground">Attention is currency.</p>
                <p className="text-muted-foreground text-xs">Alternate presence with absence to stay interesting.</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Reputation is capital.</p>
                <p className="text-muted-foreground text-xs">Guard it, invest in it, spend it on bold moves.</p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Appeal to self-interest, not mercy.</p>
                <p className="text-muted-foreground text-xs">Save time, drive status, or produce money.</p>
              </div>
            </div>
          </div>
        </EnhancedCardContent>
      </EnhancedCard>

      {/* Talk:Listen Meter & Soft-Sell Snippets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TalkListenMeter />
        <SoftSellSnippets />
      </div>

      {/* Content Cadence */}
      <ContentCadence />

      {/* Credit Router & Reputation Scorecard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CreditRouter />
        <ReputationScorecard />
      </div>

      {/* Rival Fogger */}
      <RivalFogger />

      {/* Guardrails */}
      <EnhancedCard variant="feature" className="border-red-500/20">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="text-red-500">Guardrails</EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-red-500 font-bold">•</span>
              <span>Don't "mystery" your own people. Confusion isn't charisma.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-500 font-bold">•</span>
              <span>"Controversy" must be non-fatal (tasteful edge), or it's just self-harm.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-500 font-bold">•</span>
              <span>Free favors create hidden ledgers. Pay cleanly; demand cleanly.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-500 font-bold">•</span>
              <span>Never outshine the master (usually). Manage up with calibration.</span>
            </li>
          </ul>
        </EnhancedCardContent>
      </EnhancedCard>
    </div>
  )
}
