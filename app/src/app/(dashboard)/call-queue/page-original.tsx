              <RetellDemoCall 
                accountId={selected.id}
                accountName={selected.name}
                defaultPhoneNumber={selected.phone}
                onCallInitiated={() => {
                  setShowRetellDemo(false);
                  setSelected(null);
                }}
              />se client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Phone, PhoneCall, Clock, Filter, Settings, MessageSquare, Calendar, Bot } from 'lucide-react'
import { SmsComposer } from '@/components/forms'
import { CallViaMyPhone, CalComScheduler, RetellDemoCall, DeepChatAssistant } from '@/components/features'

interface Account {
  id: string
  name: string
  city: string
  phone: string
  website?: string
  vertical?: string
  priorityTier: string
  score?: number
  status: string
}

interface RetellAgent {
  id: string
  name: string
  phone?: string
  phoneDisplay?: string
}

export default function CallQueue() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [agents, setAgents] = useState<RetellAgent[]>([])
  const [selectedAgent, setSelectedAgent] = useState<string>('')
  const [filter, setFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [showDetails, setShowDetails] = useState(false)
  const [selected, setSelected] = useState<Account | null>(null)
  const [summary, setSummary] = useState<any | null>(null)
  const [bestTimes, setBestTimes] = useState<{ suggestions: any[]; sample: number } | null>(null)
  const [showSmsComposer, setShowSmsComposer] = useState(false)
  const [showCalComScheduler, setShowCalComScheduler] = useState(false)
  const [showRetellDemo, setShowRetellDemo] = useState(false)
  const [advisor, setAdvisor] = useState<any | null>(null)
  const [notes, setNotes] = useState('')
  const [outcome, setOutcome] = useState<string>('CONNECTED')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [accRes, agentRes] = await Promise.all([
          fetch('/api/accounts?limit=200', { cache: 'no-store' }),
          fetch('/api/retell-agents', { cache: 'no-store' }),
        ])
        const accJson = await accRes.json()
        const agentJson = agentRes.ok ? await agentRes.json() : null
        if (!cancelled) {
          if (accJson?.data) setAccounts(accJson.data)
          if (agentJson?.data) {
            setAgents(agentJson.data)
            if (agentJson.data[0]?.id) setSelectedAgent(agentJson.data[0].id)
          }
        }
      } catch (e) {
        console.warn('Failed to load queue data', e)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const filteredAccounts = accounts.filter(account => {
    if (filter === 'all') return true
    return account.priorityTier === filter
  })

  const getPriorityColor = (tier: string) => {
    switch (tier) {
      case 'A+': return 'bg-red-100 text-red-800'
      case 'A': return 'bg-orange-100 text-orange-800'
      case 'B+': return 'bg-yellow-100 text-yellow-800'
      case 'B': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Call Queue</h1>
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading accounts...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Call Queue</h1>
        <div className="flex items-center space-x-4">
          <CallViaMyPhone />
          
          <div className="flex items-center space-x-2">
            <Settings className="h-4 w-4 text-muted-foreground" />
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="px-3 py-1 border rounded-md text-sm"
            >
              {agents.map(agent => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-1 border rounded-md text-sm"
            >
              <option value="all">All Tiers</option>
              <option value="A+">A+ Priority</option>
              <option value="A">A Priority</option>
              <option value="B+">B+ Priority</option>
              <option value="B">B Priority</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredAccounts.map((account) => (
          <Card key={account.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold">{account.name}</h3>
                    <Badge className={getPriorityColor(account.priorityTier)}>
                      {account.priorityTier}
                    </Badge>
                    {account.score && (
                      <span className="text-sm text-muted-foreground">
                        Score: {account.score}
                      </span>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                    <div>
                      <p><strong>Location:</strong> {account.city}</p>
                      <p><strong>Vertical:</strong> {account.vertical || 'N/A'}</p>
                    </div>
                    <div>
                      <p><strong>Phone:</strong> {account.phone}</p>
                      {account.website && (
                        <p><strong>Website:</strong> 
                          <a href={account.website} target="_blank" rel="noopener noreferrer" 
                             className="ml-1 text-primary hover:underline">
                            Visit
                          </a>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <CallViaMyPhone defaultNumber={account.phone} accountId={account.id} />
                  <Button size="sm" variant="outline" onClick={() => {
                    setSelected(account)
                    setShowDetails(true)
                    try { localStorage.setItem('advisorAccountId', account.id); window.dispatchEvent(new CustomEvent('advisorAccountChanged', { detail: account.id })) } catch {}
                    ;(async () => {
                      try {
                        const [sRes, bRes, aRes] = await Promise.all([
                          fetch(`/api/accounts/${account.id}/summary`, { cache: 'no-store' }),
                          fetch(`/api/accounts/${account.id}/best-times`, { cache: 'no-store' }),
                          fetch(`/api/accounts/${account.id}/advisor`, { cache: 'no-store' }),
                        ])
                        const sOk = sRes.ok, bOk = bRes.ok, aOk = aRes.ok
                        const sJson = sOk ? await sRes.json() : null
                        const bJson = bOk ? await bRes.json() : null
                        const aJson = aOk ? await aRes.json() : null
                        setSummary(sOk ? (sJson?.data || null) : null)
                        setBestTimes(bOk ? (bJson?.data || null) : null)
                        setAdvisor(aOk ? (aJson?.data || null) : null)
                      } catch (e) {
                        console.warn('Failed to load details', e)
                      }
                    })()
                  }}>
                    <PhoneCall className="h-4 w-4 mr-2" />
                    Call
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => {
                      setSelected(account);
                      setShowSmsComposer(true);
                    }}
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    SMS
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => {
                      setSelected(account);
                      setShowCalComScheduler(true);
                    }}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => {
                      setSelected(account);
                      setShowRetellDemo(true);
                    }}
                  >
                    <Bot className="h-4 w-4 mr-2" />
                    AI Demo
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => {
                    setSelected(account)
                    setShowDetails(true)
                    try { localStorage.setItem('advisorAccountId', account.id); window.dispatchEvent(new CustomEvent('advisorAccountChanged', { detail: account.id })) } catch {}
                    ;(async () => {
                      try {
                        const [sRes, bRes, aRes] = await Promise.all([
                          fetch(`/api/accounts/${account.id}/summary`, { cache: 'no-store' }),
                          fetch(`/api/accounts/${account.id}/best-times`, { cache: 'no-store' }),
                          fetch(`/api/accounts/${account.id}/advisor`, { cache: 'no-store' }),
                        ])
                        const sOk = sRes.ok, bOk = bRes.ok, aOk = aRes.ok
                        const sJson = sOk ? await sRes.json() : null
                        const bJson = bOk ? await bRes.json() : null
                        const aJson = aOk ? await aRes.json() : null
                        setSummary(sOk ? (sJson?.data || null) : null)
                        setBestTimes(bOk ? (bJson?.data || null) : null)
                        setAdvisor(aOk ? (aJson?.data || null) : null)
                      } catch (e) {
                        console.warn('Failed to load details', e)
                      }
                    })()
                  }}>
                    View Details\n                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {showDetails && selected && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => { setShowDetails(false); setSummary(null); }} />
          <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white dark:bg-neutral-900 shadow-xl p-4 overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold">{selected.name}</h2>
                <p className="text-sm text-muted-foreground">{selected.city} • {selected.vertical} • {selected.priorityTier}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowDetails(false)}>Close</Button>
            </div>

            <div className="mt-4 grid gap-3">
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Your efficiency (last 7 days)</div>
                  <div className="text-sm">
                    <strong>Activities:</strong> {summary?.metrics?.myActivityLast7Days ?? '�"'}
                  </div>
                  <div className="text-sm">
                    <strong>Total Calls (Account):</strong> {summary?.metrics?.totalCalls ?? '�"'}
                  </div>
                  <div className="text-sm">
                    <strong>Last Activity:</strong> {summary?.metrics?.lastActivityAt ? new Date(summary.metrics.lastActivityAt).toLocaleString() : '�"'}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Best times to call</div>
                  <ul className="list-disc pl-5 space-y-1 text-sm">
                    {(bestTimes?.suggestions || []).map((s: any, idx: number) => (
                      <li key={idx}>{s.label}{s.successRate ? ` • ${s.successRate}% success` : ''}</li>
                    ))}
                    {(!bestTimes || (bestTimes?.suggestions || []).length === 0) && (
                      <li className="text-muted-foreground">Insufficient data - using generic suggestions</li>
                    )}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Who to speak to</div>
                  <ul className="list-disc pl-5 space-y-1 text-sm">
                    {(advisor?.whoToSpeakTo || []).map((c: any, i: number) => (
                      <li key={i}>{c.name || c.role}{c.role && c.name ? ` - ${c.role}` : ''}</li>
                    ))}
                    {(!advisor || (advisor?.whoToSpeakTo || []).length === 0) && (
                      <li className="text-muted-foreground">Office Manager / Practice Manager</li>
                    )}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Suggested approach</div>
                  <p className="text-sm whitespace-pre-wrap">{advisor?.suggestedApproach || 'Align to vertical: lead with outcomes, then process and configuration.'}</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Call Script</div>
                  <pre className="whitespace-pre-wrap text-sm">{(summary?.script || advisor?.script) || 'Loading script...' }</pre>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground mb-2">Send SMS</div>
                  <SmsComposer to={selected?.phone || ''} accountId={selected?.id} />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 space-y-2">
                  <div className="text-sm text-muted-foreground">Log Call</div>
                  <div className="grid grid-cols-3 gap-2">
                    {['NO_ANSWER','VOICEMAIL','CONNECTED','QUALIFIED','DEMO_SET','DO_NOT_CALL'].map((o) => (
                      <Button key={o} variant={outcome===o? 'default':'outline'} size="sm" onClick={() => setOutcome(o)}>
                        {o.replace('_',' ')}
                      </Button>
                    ))}
                  </div>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Notes"
                    className="w-full rounded-md border p-2 h-24 bg-background"
                  />
                  <Button disabled={saving} onClick={async () => {
                    if (!selected) return
                    setSaving(true)
                    try {
                      await fetch('/api/calls/log', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          accountId: selected.id,
                          outcome,
                          notes,
                        })
                      })
                      setNotes('')
                    } catch (e) {
                      console.warn('Failed to log call', e)
                    } finally {
                      setSaving(false)
                    }
                  }}>Save</Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}

      {filteredAccounts.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Phone className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No accounts found</h3>
            <p className="text-muted-foreground">
              {filter === 'all' 
                ? 'No accounts in the call queue.' 
                : `No accounts found for ${filter} priority tier.`
              }
            </p>
          </CardContent>
        </Card>
      )}

      {/* SMS Composer Modal */}
      {showSmsComposer && selected && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Send SMS to {selected.name}</h2>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setShowSmsComposer(false);
                    setSelected(null);
                  }}
                >
                  �
                </Button>
              </div>
              <SmsComposer 
                accountId={selected.id}
                to={selected.phone}
                onSent={() => {
                  setShowSmsComposer(false);
                  setSelected(null);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Cal.com Scheduler Modal */}
      {showCalComScheduler && selected && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Schedule with {selected.name}</h2>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setShowCalComScheduler(false);
                    setSelected(null);
                  }}
                >
                  �
                </Button>
              </div>
              <CalComScheduler 
                accountId={selected.id}
                accountName={selected.name}
                contactEmail={selected.phone}
                onBookingCreated={() => {
                  setShowCalComScheduler(false);
                  setSelected(null);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Retell AI Demo Modal */}
      {showRetellDemo && selected && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">AI Demo Call for {selected.name}</h2>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setShowRetellDemo(false);
                    setSelected(null);
                  }}
                >
                  �
                </Button>
              </div>
               param($m) ($m.Value -replace 'to\s*=','defaultPhoneNumber=')  {
                  setShowRetellDemo(false);
                  setSelected(null);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* DeepChat AI Assistant */}
      {selected && (
        <div className="mt-6">
          <DeepChatAssistant 
            accountId={selected.id}
            accountName={selected.name}
            vertical={selected.vertical}
            onScriptGenerated={(script) => {
              // Handle script generation if needed
              console.log('Generated script:', script);
            }}
          />
        </div>
      )}
    </div>
  )
}








