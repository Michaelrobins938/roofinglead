'use client'

import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { getMainNavigation, getToolsNavigation, getAdminNavigation, NavigationItem } from '@/lib/navigation'

interface AdvisorData {
  account?: {
    city?: string
    vertical?: string
    priorityTier?: string
    name?: string
  }
  script?: string
}

interface BestTimesData {
  suggestions?: Array<{
    label: string
  }>
}

export function Sidebar() {
  const pathname = usePathname()
  const [advisor, setAdvisor] = useState<AdvisorData | null>(null)
  const [bestTimes, setBestTimes] = useState<BestTimesData | null>(null)
  const [accountName, setAccountName] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const navigationSections: { title: string; items: NavigationItem[] }[] = [
    { title: 'Main', items: getMainNavigation() },
    { title: 'Tools', items: getToolsNavigation() },
    { title: 'Admin', items: getAdminNavigation() }
  ]

  async function loadAdvisorFor(id: string) {
    try {
      setLoading(true)
      const [advRes, btRes] = await Promise.all([
        fetch(`/api/accounts/${id}/advisor`, { cache: 'no-store' }),
        fetch(`/api/accounts/${id}/best-times`, { cache: 'no-store' })
      ])
      const adv = await advRes.json()
      const bt = await btRes.json()
      setAdvisor(adv?.data || null)
      setBestTimes(bt?.data || null)
      setAccountName(adv?.data?.account?.name || '')
    } catch {
      setAdvisor(null)
      setBestTimes(null)
      setAccountName('')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    try {
      const id = typeof window !== 'undefined' ? localStorage.getItem('advisorAccountId') : null
      if (id) loadAdvisorFor(id)
      const onStorage = (e: StorageEvent) => {
        if (e.key === 'advisorAccountId' && e.newValue) {
          loadAdvisorFor(e.newValue)
        }
      }
      window.addEventListener('storage', onStorage)
      return () => window.removeEventListener('storage', onStorage)
    } catch {}
  }, [])

  return (
    <aside className="flex h-screen w-72 min-w-[16rem] flex-col border-r border-border bg-surface">
      <div className="flex h-20 items-center gap-3 border-b border-border/70 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-gold/40 bg-gold/10">
          <span className="text-lg font-semibold text-gold">F</span>
        </div>
        <div>
          <p className="text-base font-semibold text-text">Forsythe</p>
          <p className="text-xs text-text-muted">Command Center</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-6">
        <div className="space-y-8">
          {navigationSections.map((section) => (
            <div key={section.title}>
              <p className="px-2 text-[0.65rem] font-semibold uppercase tracking-wider text-text-muted">
                {section.title}
              </p>
              <div className="mt-2 space-y-1">
                {section.items.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        'flex items-center rounded-lg px-3 py-2 text-sm transition-colors',
                        isActive
                          ? 'bg-gold/15 text-gold'
                          : 'text-text-muted hover:bg-surface-2 hover:text-text'
                      )}
                    >
                      <item.icon className={cn('mr-3 h-5 w-5', isActive ? 'text-gold' : 'text-text-muted')} />
                      <span className="truncate">{item.name}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      <div className="border-t border-border/70 px-4 py-5">
        <p className="px-1 text-[0.65rem] font-semibold uppercase tracking-wider text-text-muted">Advisor</p>
        {loading && <p className="px-1 pt-2 text-sm text-text-muted">Loading…</p>}

        {!loading && advisor && (
          <div className="mt-3 space-y-3 rounded-lg border border-border/70 bg-surface-2 p-3">
            <div>
              <p className="text-sm font-medium text-text">{accountName || 'Selected Account'}</p>
              <p className="text-xs text-text-muted">
                {[advisor.account?.city, advisor.account?.vertical, advisor.account?.priorityTier]
                  .filter(Boolean)
                  .join(' • ')}
              </p>
            </div>

            <div className="space-y-2 text-xs text-text-muted">
              <div>
                <p className="font-semibold text-text">Best Times</p>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-text-muted">
                  {(bestTimes?.suggestions || []).slice(0, 3).map((s, index: number) => (
                    <li key={index}>{s.label}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-semibold text-text">Script</p>
                <div className="mt-1 line-clamp-4 whitespace-pre-wrap text-text-muted">
                  {advisor.script}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Link href="/advisor" className="text-xs font-medium text-gold hover:text-gold/80 transition-colors">
                Open Advisor
              </Link>
              <button
                className="text-xs text-text-muted hover:text-text transition-colors"
                onClick={() => {
                  localStorage.removeItem('advisorAccountId')
                  setAdvisor(null)
                  setBestTimes(null)
                  setAccountName('')
                }}
                suppressHydrationWarning
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {!loading && !advisor && (
          <p className="mt-3 rounded-md border border-border/70 bg-surface-2 px-3 py-2 text-xs text-text-muted">
            Select an account (e.g., in Call Queue) to see guidance here.
          </p>
        )}
      </div>
    </aside>
  )
}
