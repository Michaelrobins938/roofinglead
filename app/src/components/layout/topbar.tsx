'use client'

import { useSession, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, User, LogOut } from 'lucide-react'
import { ThemeToggle } from '@/components/common/ThemeToggle'

export function TopBar() {
  const { data: session } = useSession()

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-surface/50 backdrop-blur-sm px-6">
      <div className="flex items-center space-x-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <Input
            placeholder="Search accounts, contacts..."
            className="pl-10 w-80 bg-surface border-border text-text placeholder:text-text-muted focus:border-gold focus:ring-gold/20"
            suppressHydrationWarning
          />
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        <ThemeToggle />
        <div className="flex items-center space-x-2 text-sm text-text-muted">
          <User className="h-4 w-4" />
          <span className="text-text">{session?.user?.name}</span>
          <span className="text-xs bg-surface-2 text-text px-2 py-1 rounded-pill border border-border">
            {(session?.user as any)?.role}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => signOut()}
          className="text-text-muted hover:text-text hover:bg-surface-2"
          suppressHydrationWarning
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  )
}
