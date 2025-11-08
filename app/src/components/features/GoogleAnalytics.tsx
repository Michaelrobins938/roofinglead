"use client";

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import GoogleAnalyticsService from '@/lib/google-analytics';

interface GoogleAnalyticsProps {
  measurementId?: string;
}

export function GoogleAnalytics({ measurementId }: GoogleAnalyticsProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const ga = new GoogleAnalyticsService(measurementId);

  useEffect(() => {
    // Initialize Google Analytics
    ga.initialize();
  }, []);

  useEffect(() => {
    // Track page views on route change
    const url = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    
    ga.trackPageView({
      page_title: document.title,
      page_location: window.location.href,
      page_path: pathname,
    });
  }, [pathname, searchParams]);

  // This component doesn't render anything
  return null;
}

export default GoogleAnalytics;
