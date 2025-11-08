import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import DashboardPage from '@/app/(dashboard)/dashboard/page';

// Mock the next-auth session
jest.mock('next-auth/react', () => ({
  useSession: () => ({ data: { user: { name: 'Test User' } }, status: 'authenticated' }),
}));

// Mock child components that might cause issues
jest.mock('@/components/ui/enhanced-card', () => ({
  EnhancedCard: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  EnhancedCardContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  EnhancedCardHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  EnhancedCardTitle: ({ children }: { children: React.ReactNode }) => <h1>{children}</h1>,
}));

jest.mock('@/components/ui/enhanced-button', () => ({
  EnhancedButton: ({ children }: { children: React.ReactNode }) => <button>{children}</button>,
}));

jest.mock('@/components/ui/loading-states', () => ({
  LoadingState: () => <div>Loading...</div>,
  LoadingSkeleton: () => <div>Skeleton</div>,
  LoadingSpinner: () => <div>Spinner</div>,
}));

jest.mock('@/components/common/FeatureShowcase', () => ({
  FeatureShowcase: () => <div>Feature Showcase</div>,
}));

jest.mock('@/components/charts', () => ({
  NoirLineChart: () => <div>Line Chart</div>,
}));

jest.mock('@/components/ui/toast-system', () => ({
  useToast: () => ({ success: jest.fn(), error: jest.fn() }),
}));

jest.mock('@/components/productivity/RealTimeLeaderboard', () => ({
  RealTimeLeaderboard: () => <div>Leaderboard</div>,
}));

jest.mock('@/components/productivity/ActivityStreamer', () => ({
  ActivityStreamer: () => <div>Activity Streamer</div>,
}));

jest.mock('@/components/productivity/NextBestAction', () => ({
  NextBestAction: () => <div>Next Best Action</div>,
}));

jest.mock('@/components/productivity/DailyGoalsWidget', () => ({
  DailyGoalsWidget: () => <div>Daily Goals Widget</div>,
}));

describe('DashboardPage', () => {
  beforeEach(() => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      })
    ) as jest.Mock;
  });

  it('renders a loading skeleton initially', () => {
    render(<DashboardPage />);
    expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
  });

  it('renders the dashboard after data fetching', async () => {
    render(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });
  });
});