// Mobile-specific enhancements for SalesAdvisorChat
export const mobileOptimizations = {
  // Touch-friendly button sizes (minimum 44px for iOS/Android guidelines)
  touchTargets: {
    minimum: 44,
    recommended: 48,
    comfortable: 56
  },

  // Safe area insets for devices with notches
  safeAreas: {
    top: 'env(safe-area-inset-top)',
    bottom: 'env(safe-area-inset-bottom)',
    left: 'env(safe-area-inset-left)',
    right: 'env(safe-area-inset-right)'
  },

  // Voice recognition setup for field use
  voiceConfig: {
    continuous: false,
    interimResults: true,
    lang: 'en-US',
    maxAlternatives: 1
  },

  // Offline capability suggestions
  offlineSupport: {
    cacheKey: 'sales-advisor-offline',
    maxCachedMessages: 50,
    syncInterval: 30000 // 30 seconds
  },

  // Performance optimizations
  performance: {
    virtualScrollThreshold: 100,
    messageBatchSize: 10,
    debounceDelay: 300
  }
};

// Field work specific quick actions
export const fieldQuickActions = [
  {
    id: 'prospect-research',
    title: 'Quick Prospect Intel',
    description: 'Get basic company info in 30 seconds',
    icon: '🔍',
    action: 'Research this company and give me their key pain points',
    category: 'Research',
    estimatedTime: '30s'
  },
  {
    id: 'price-objection',
    title: 'Price Objection Handler',
    description: 'Instant responses to budget concerns',
    icon: '💰',
    action: 'Help me handle price objections for enterprise software',
    category: 'Objections',
    estimatedTime: '45s'
  },
  {
    id: 'call-script',
    title: 'Cold Call Opener',
    description: 'Perfect first 30 seconds',
    icon: '📞',
    action: 'Create a compelling cold call opening script',
    category: 'Scripts',
    estimatedTime: '1m'
  },
  {
    id: 'meeting-close',
    title: 'Meeting Closer',
    description: 'How to end calls effectively',
    icon: '🎯',
    action: 'Help me close this call and schedule a follow-up',
    category: 'Strategy',
    estimatedTime: '30s'
  },
  {
    id: 'competitor-comparison',
    title: 'Competitor Intel',
    description: 'Quick competitive analysis',
    icon: '⚔️',
    action: 'How do I position against [competitor name]?',
    category: 'Analysis',
    estimatedTime: '1m'
  },
  {
    id: 'demo-setup',
    title: 'Demo Prep',
    description: 'Pre-call checklist',
    icon: '🎬',
    action: 'What should I check before this demo call?',
    category: 'Preparation',
    estimatedTime: '45s'
  }
];

// Mobile-first responsive breakpoints
export const mobileBreakpoints = {
  xs: '320px',    // Small phones
  sm: '640px',    // Large phones
  md: '768px',    // Tablets
  lg: '1024px',   // Desktop
  xl: '1280px'    // Large desktop
};

// Theme colors optimized for mobile use
export const mobileTheme = {
  primary: {
    50: '#fffbeb',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    900: '#78350f'
  },
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6'
};

// Accessibility improvements for mobile
export const accessibilityFeatures = {
  // High contrast mode support
  highContrast: {
    enabled: 'prefers-contrast: more',
    colors: {
      text: '#ffffff',
      background: '#000000',
      border: '#ffffff'
    }
  },

  // Reduced motion support
  reducedMotion: {
    enabled: 'prefers-reduced-motion: reduce',
    animations: ['bounce', 'pulse', 'spin']
  },

  // Large text support
  largeText: {
    minFontSize: '16px',
    scalingFactor: 1.25
  }
};

// Battery optimization for field use
export const batteryOptimization = {
  // Reduce animations when battery is low
  lowBatteryMode: 'navigator.getBattery && navigator.getBattery().then(battery => battery.level < 0.2)',
  
  // Reduce network requests when connection is poor
  networkAware: 'navigator.connection && navigator.connection.effectiveType',
  
  // Auto-pause features when app is backgrounded
  backgroundHandling: 'visibilitychange'
};
