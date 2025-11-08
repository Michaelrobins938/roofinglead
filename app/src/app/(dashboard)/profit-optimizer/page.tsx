"use client";

import dynamic from 'next/dynamic';

const ProfitOptimizerDashboard = dynamic(
  () => import('@/components/features/ProfitOptimizerDashboard').then(mod => ({ default: mod.ProfitOptimizerDashboard })),
  { ssr: false }
);

export default function ProfitOptimizerPage() {
  return (
    <div className="min-h-screen">
      <ProfitOptimizerDashboard />
    </div>
  );
}
