'use client';

import { Sidebar } from '@/components/layout/sidebar';
import { TopBar } from '@/components/layout/topbar';
import { FeatureDiscovery } from '@/components/common';
import { AuthGuard } from '@/components/auth/AuthGuard';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-surface text-text">
        <Sidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <TopBar />

          <main className="flex-1 overflow-auto bg-surface-2 p-4 lg:p-6">
            {children}
          </main>
        </div>

        <FeatureDiscovery />
      </div>
    </AuthGuard>
  );
}
