// Google Analytics 4 integration
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

export interface GAEvent {
  action: string;
  category: string;
  label?: string;
  value?: number;
  custom_parameters?: Record<string, any>;
}

export interface GAPageView {
  page_title: string;
  page_location: string;
  page_path?: string;
  custom_parameters?: Record<string, any>;
}

export class GoogleAnalyticsService {
  private measurementId: string;
  private isInitialized: boolean = false;

  constructor(measurementId?: string) {
    this.measurementId = measurementId || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';
  }

  /**
   * Initialize Google Analytics
   */
  initialize(): void {
    if (typeof window === 'undefined' || this.isInitialized) return;

    // Load Google Analytics script
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${this.measurementId}`;
    document.head.appendChild(script);

    // Initialize dataLayer and gtag
    window.dataLayer = window.dataLayer || [];
    window.gtag = function() {
      window.dataLayer.push(arguments);
    };

    window.gtag('js', new Date());
    window.gtag('config', this.measurementId, {
      page_title: document.title,
      page_location: window.location.href,
    });

    this.isInitialized = true;
  }

  /**
   * Track page view
   */
  trackPageView(pageView: GAPageView): void {
    if (typeof window === 'undefined' || !this.isInitialized) return;

    window.gtag('config', this.measurementId, {
      page_title: pageView.page_title,
      page_location: pageView.page_location,
      page_path: pageView.page_path || window.location.pathname,
      ...pageView.custom_parameters,
    });
  }

  /**
   * Track custom event
   */
  trackEvent(event: GAEvent): void {
    if (typeof window === 'undefined' || !this.isInitialized) return;

    window.gtag('event', event.action, {
      event_category: event.category,
      event_label: event.label,
      value: event.value,
      ...event.custom_parameters,
    });
  }

  /**
   * Track demo booking
   */
  trackDemoBooking(accountId: string, accountName: string): void {
    this.trackEvent({
      action: 'demo_booking',
      category: 'engagement',
      label: accountName,
      custom_parameters: {
        account_id: accountId,
        account_name: accountName,
      },
    });
  }

  /**
   * Track call made
   */
  trackCallMade(accountId: string, accountName: string, outcome?: string): void {
    this.trackEvent({
      action: 'call_made',
      category: 'engagement',
      label: accountName,
      custom_parameters: {
        account_id: accountId,
        account_name: accountName,
        call_outcome: outcome,
      },
    });
  }

  /**
   * Track SMS sent
   */
  trackSMSSent(accountId: string, accountName: string): void {
    this.trackEvent({
      action: 'sms_sent',
      category: 'engagement',
      label: accountName,
      custom_parameters: {
        account_id: accountId,
        account_name: accountName,
      },
    });
  }

  /**
   * Track user login
   */
  trackLogin(userId: string, userRole: string): void {
    this.trackEvent({
      action: 'login',
      category: 'authentication',
      custom_parameters: {
        user_id: userId,
        user_role: userRole,
      },
    });
  }

  /**
   * Track calendar event created
   */
  trackCalendarEventCreated(eventType: string, accountId?: string): void {
    this.trackEvent({
      action: 'calendar_event_created',
      category: 'calendar',
      label: eventType,
      custom_parameters: {
        event_type: eventType,
        account_id: accountId,
      },
    });
  }

  /**
   * Track conversion (demo attended, deal closed, etc.)
   */
  trackConversion(conversionType: string, value?: number, accountId?: string): void {
    this.trackEvent({
      action: 'conversion',
      category: 'conversion',
      label: conversionType,
      value,
      custom_parameters: {
        conversion_type: conversionType,
        account_id: accountId,
      },
    });
  }

  /**
   * Track time on page
   */
  trackTimeOnPage(pageName: string, timeSpent: number): void {
    this.trackEvent({
      action: 'time_on_page',
      category: 'engagement',
      label: pageName,
      value: timeSpent,
    });
  }

  /**
   * Track search performed
   */
  trackSearch(searchTerm: string, resultsCount: number): void {
    this.trackEvent({
      action: 'search',
      category: 'engagement',
      label: searchTerm,
      value: resultsCount,
    });
  }

  /**
   * Track error
   */
  trackError(errorType: string, errorMessage: string, page?: string): void {
    this.trackEvent({
      action: 'error',
      category: 'error',
      label: errorType,
      custom_parameters: {
        error_message: errorMessage,
        page: page || window.location.pathname,
      },
    });
  }
}

// React hook for Google Analytics
export function useGoogleAnalytics() {
  const ga = new GoogleAnalyticsService();

  return {
    trackPageView: (pageView: GAPageView) => ga.trackPageView(pageView),
    trackEvent: (event: GAEvent) => ga.trackEvent(event),
    trackDemoBooking: (accountId: string, accountName: string) => ga.trackDemoBooking(accountId, accountName),
    trackCallMade: (accountId: string, accountName: string, outcome?: string) => ga.trackCallMade(accountId, accountName, outcome),
    trackSMSSent: (accountId: string, accountName: string) => ga.trackSMSSent(accountId, accountName),
    trackLogin: (userId: string, userRole: string) => ga.trackLogin(userId, userRole),
    trackCalendarEventCreated: (eventType: string, accountId?: string) => ga.trackCalendarEventCreated(eventType, accountId),
    trackConversion: (conversionType: string, value?: number, accountId?: string) => ga.trackConversion(conversionType, value, accountId),
    trackTimeOnPage: (pageName: string, timeSpent: number) => ga.trackTimeOnPage(pageName, timeSpent),
    trackSearch: (searchTerm: string, resultsCount: number) => ga.trackSearch(searchTerm, resultsCount),
    trackError: (errorType: string, errorMessage: string, page?: string) => ga.trackError(errorType, errorMessage, page),
  };
}

export default GoogleAnalyticsService;

