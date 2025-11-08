'use client'

import { useEffect, useState } from 'react'
import { EnhancedCard, EnhancedCardHeader, EnhancedCardTitle, EnhancedCardContent } from '@/components/ui'
import { PhoneCall, AlertTriangle, CheckCircle2, TrendingUp } from 'lucide-react'

interface CallMetric {
  id: string
  callLogId: string
  talkTimeMs: number
  listenTimeMs: number
  talkRatio: number | null
  questionCount: number
  pauseCount: number
  createdAt: string
}

interface TalkListenMeterProps {
  userId?: string
  limit?: number
}

export function TalkListenMeter({ userId, limit = 10 }: TalkListenMeterProps) {
  const [metrics, setMetrics] = useState<CallMetric[]>([])
  const [loading, setLoading] = useState(true)
  const [avgTalkRatio, setAvgTalkRatio] = useState<number>(0)

  useEffect(() => {
    loadMetrics()
  }, [userId])

  const loadMetrics = async () => {
    try {
      const params = new URLSearchParams()
      if (userId) params.set('userId', userId)
      params.set('limit', String(limit))

      const res = await fetch(`/api/call-metrics?${params}`)
      const data = await res.json()

      if (data.success) {
        setMetrics(data.data)

        // Calculate average talk ratio
        const validRatios = data.data.filter((m: CallMetric) => m.talkRatio !== null)
        if (validRatios.length > 0) {
          const sum = validRatios.reduce((acc: number, m: CallMetric) => acc + (m.talkRatio || 0), 0)
          setAvgTalkRatio(sum / validRatios.length)
        }
      }
    } catch (error) {
      console.error('Error loading call metrics:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTalkRatioColor = (ratio: number) => {
    if (ratio > 0.6) return 'text-red-500'
    if (ratio > 0.5) return 'text-amber-500'
    return 'text-teal-500'
  }

  const getTalkRatioIcon = (ratio: number) => {
    if (ratio > 0.6) return <AlertTriangle className="h-4 w-4 text-red-500" />
    if (ratio > 0.5) return <TrendingUp className="h-4 w-4 text-amber-500" />
    return <CheckCircle2 className="h-4 w-4 text-teal-500" />
  }

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <EnhancedCard variant="feature">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <PhoneCall className="h-5 w-5" />
            Talk:Listen Meter
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="text-center py-8 text-muted-foreground">Loading metrics...</div>
        </EnhancedCardContent>
      </EnhancedCard>
    )
  }

  return (
    <EnhancedCard variant="feature">
      <EnhancedCardHeader>
        <EnhancedCardTitle className="flex items-center gap-2">
          <PhoneCall className="h-5 w-5" />
          Talk:Listen Meter
        </EnhancedCardTitle>
        <p className="text-sm text-muted-foreground mt-2">
          Optimal talk ratio: 40-50%. Silence = leverage. Ask more, talk less.
        </p>
      </EnhancedCardHeader>
      <EnhancedCardContent className="space-y-6">
        {/* Average Talk Ratio */}
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Your Average Talk Ratio</p>
            <p className={`text-3xl font-bold ${getTalkRatioColor(avgTalkRatio)}`}>
              {(avgTalkRatio * 100).toFixed(1)}%
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Target: 40-50%</p>
            <p className="text-xs text-muted-foreground mt-1">
              {avgTalkRatio > 0.6 ? 'Talk less. Ask questions.' : avgTalkRatio > 0.5 ? 'Almost there' : 'Perfect leverage'}
            </p>
          </div>
        </div>

        {/* Recent Calls */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Recent Calls</h3>
          {metrics.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No call metrics yet. Start logging calls to track your talk:listen ratio.
            </p>
          ) : (
            <div className="space-y-2">
              {metrics.map((metric) => {
                const ratio = metric.talkRatio || 0
                return (
                  <div
                    key={metric.id}
                    className="flex items-center justify-between p-3 bg-card border border-border rounded-lg hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {getTalkRatioIcon(ratio)}
                      <div>
                        <p className="text-sm font-medium">
                          Talk: {formatDuration(metric.talkTimeMs)} | Listen: {formatDuration(metric.listenTimeMs)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {metric.questionCount} questions · {metric.pauseCount} pauses
                        </p>
                      </div>
                    </div>
                    <div className={`text-right ${getTalkRatioColor(ratio)}`}>
                      <p className="text-lg font-bold">{(ratio * 100).toFixed(0)}%</p>
                      <p className="text-xs">talk</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Quick Tips */}
        <div className="border-t border-border pt-4">
          <h4 className="text-xs font-semibold text-muted-foreground mb-2">POWER MOVES</h4>
          <ul className="space-y-1 text-xs text-muted-foreground">
            <li>• Ratio &gt;60%? Ask one sharp question → stop talking for 7 seconds</li>
            <li>• People fill silence; you learn leverage</li>
            <li>• Over-talking signals insecurity</li>
          </ul>
        </div>
      </EnhancedCardContent>
    </EnhancedCard>
  )
}
