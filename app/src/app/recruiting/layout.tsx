import { ReactNode } from 'react';
import { Metadata } from 'next';
import { Sidebar } from '@/components/layout/sidebar';
import { MainNav } from '@/components/layout/main-nav';
import { UserNav } from '@/components/layout/user-nav';

export const metadata: Metadata = {
  title: 'Recruiting | Forsythe Dashboard',
  description: 'Recruiting tools and resources for Forsythe Publishing & Marketing',
};

export default function RecruitingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b bg-background">
        <div className="flex h-16 items-center px-4">
          <MainNav className="mx-6" />
          <div className="ml-auto flex items-center space-x-4">
            <UserNav />
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6 bg-muted/20">
          {children}
        </main>
      </div>
    </div>
  );
}
