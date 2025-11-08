'use client'

import { useEffect, useState } from 'react'
import { EnhancedCard, EnhancedCardHeader, EnhancedCardTitle, EnhancedCardContent } from '@/components/ui'
import { Trophy, Clock, CheckCircle, ThumbsUp, TrendingUp, Award } from 'lucide-react'
import { format, startOfWeek } from 'date-fns'

interface ReputationScore {
  id: string
  userId: string
  weekOf: string
  avgResponseMin: number | null
  promiseKeptRate: number | null
  npsScore: number | null
  publicWins: number
  totalInteractions: number
  createdAt: string
}

interface ReputationScorecardProps {
  userId?: string
}

export function ReputationScorecard({ userId }: ReputationScorecardProps) {
  const [scores, setScores] = useState<ReputationScore[]>([])
  const [loading, setLoading] = useState(true)
  const [currentScore, setCurrentScore] = useState<ReputationScore | null>(null)

  useEffect(() => {
    loadScores()
  }, [userId])

  const loadScores = async () => {
    try {
      const params = new URLSearchParams()
      if (userId) params.set('userId', userId)

      const res = await fetch(`/api/reputation-scores?${params}`)
      const data = await res.json()

      if (data.success) {
        setScores(data.data)
        if (data.data.length > 0) {
          setCurrentScore(data.data[0]) // Most recent score
        }
      }
    } catch (error) {
      console.error('Error loading reputation scores:', error)
    } finally {
      setLoading(false)
    }
  }

  const getResponseTimeGrade = (avgMin: number | null) => {
    if (!avgMin) return { grade: 'N/A', color: 'text-muted-foreground' }
    if (avgMin <= 15) return { grade: 'A+', color: 'text-teal-500' }
    if (avgMin <= 30) return { grade: 'A', color: 'text-blue-500' }
    if (avgMin <= 60) return { grade: 'B', color: 'text-amber-500' }
    return { grade: 'C', color: 'text-red-500' }
  }

  const getPromiseKeptGrade = (rate: number | null) => {
    if (!rate) return { grade: 'N/A', color: 'text-muted-foreground' }
    if (rate >= 95) return { grade: 'A+', color: 'text-teal-500' }
    if (rate >= 85) return { grade: 'A', color: 'text-blue-500' }
    if (rate >= 75) return { grade: 'B', color: 'text-amber-500' }
    return { grade: 'C', color: 'text-red-500' }
  }

  const getNPSGrade = (nps: number | null) => {
    if (nps === null) return { grade: 'N/A', color: 'text-muted-foreground' }
    if (nps >= 70) return { grade: 'A+', color: 'text-teal-500' }
    if (nps >= 50) return { grade: 'A', color: 'text-blue-500' }
    if (nps >= 30) return { grade: 'B', color: 'text-amber-500' }
    return { grade: 'C', color: 'text-red-500' }
  }

  const formatResponseTime = (minutes: number | null) => {
    if (!minutes) return 'N/A'
    if (minutes < 60) return `${Math.round(minutes)}m`
    const hours = Math.floor(minutes / 60)
    const mins = Math.round(minutes % 60)
    return `${hours}h ${mins}m`
  }

  if (loading) {
    return (
      <EnhancedCard variant="feature">
        <EnhancedCardHeader>
          <EnhancedCardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Reputation Scorecard
          </EnhancedCardTitle>
        </EnhancedCardHeader>
        <EnhancedCardContent>
          <div className="text-center py-8 text-muted-foreground">Loading scorecard...</div>
        </EnhancedCardContent>
      </EnhancedCard>
    )
  }

  const responseGrade = getResponseTimeGrade(currentScore?.avgResponseMin || null)
  const promiseGrade = getPromiseKeptGrade(currentScore?.promiseKeptRate || null)
  const npsGrade = getNPSGrade(currentScore?.npsScore || null)

  return (
    <EnhancedCard variant="feature">
      <EnhancedCardHeader>
        <EnhancedCardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5" />
          Reputation Scorecard
        </EnhancedCardTitle>
        <p className="text-sm text-muted-foreground mt-2">
          Reputation is capital. Guard it, invest in it, spend it on bold moves.
        </p>
      </EnhancedCardHeader>
      <EnhancedCardContent className="space-y-6">
        {!currentScore ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No reputation data yet. Start tracking your interactions.
          </p>
        ) : (
          <>
            {/* Current Week Score */}
            <div className="p-4 bg-gradient-to-br from-gold/10 to-purple-500/10 border border-gold/20 rounded-lg">
              <p className="text-xs font-medium text-muted-foreground mb-2">
                Week of {format(new Date(currentScore.weekOf), 'MMM d, yyyy')}
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Response Time</p>
                  </div>
                  <p className={`text-2xl font-bold ${responseGrade.color}`}>
                    {responseGrade.grade}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatResponseTime(currentScore.avgResponseMin)}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Promises Kept</p>
                  </div>
                  <p className={`text-2xl font-bold ${promiseGrade.color}`}>
                    {promiseGrade.grade}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {currentScore.promiseKeptRate?.toFixed(0) || 0}%
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <ThumbsUp className="h-4 w-4 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">NPS Score</p>
                  </div>
                  <p className={`text-2xl font-bold ${npsGrade.color}`}>
                    {npsGrade.grade}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {currentScore.npsScore !== null ? currentScore.npsScore : 'N/A'}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Award className="h-4 w-4 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Public Wins</p>
                  </div>
                  <p className="text-2xl font-bold text-gold">
                    {currentScore.publicWins}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {currentScore.totalInteractions} total
                  </p>
                </div>
              </div>
            </div>

            {/* Historical Trend */}
            {scores.length > 1 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-foreground">Historical Trend</h3>
                <div className="space-y-2">
                  {scores.slice(1, 5).map((score) => {
                    const respGrade = getResponseTimeGrade(score.avgResponseMin)
                    const promGrade = getPromiseKeptGrade(score.promiseKeptRate)

                    return (
                      <div
                        key={score.id}
                        className="flex items-center justify-between p-3 bg-card border border-border rounded-lg"
                      >
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            Week of {format(new Date(score.weekOf), 'MMM d')}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {score.totalInteractions} interactions · {score.publicWins} wins
                          </p>
                        </div>
                        <div className="flex gap-4 text-right">
                          <div>
                            <p className={`text-lg font-bold ${respGrade.color}`}>
                              {respGrade.grade}
                            </p>
                            <p className="text-xs text-muted-foreground">Response</p>
                          </div>
                          <div>
                            <p className={`text-lg font-bold ${promGrade.color}`}>
                              {promGrade.grade}
                            </p>
                            <p className="text-xs text-muted-foreground">Promise</p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Reputation Rules */}
            <div className="border-t border-border pt-4">
              <h4 className="text-xs font-semibold text-muted-foreground mb-2">REPUTATION PROTOCOL</h4>
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li>• Response time: &lt;15m = leverage. &gt;60m = invisible.</li>
                <li>• Promise-kept rate: Track like ARR. Under 85% = credibility leak.</li>
                <li>• Public wins: Ship outcomes quarterly. Silence ≠ weakness; it's leverage.</li>
                <li>• Treat reputation as capital—spend it on bold moves that buy more attention.</li>
              </ul>
            </div>
          </>
        )}
      </EnhancedCardContent>
    </EnhancedCard>
  )
}
