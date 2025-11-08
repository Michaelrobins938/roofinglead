// Feature flags configuration for modular functionality
export const FEATURE_FLAGS = {
  // Lead Management / CRM
  ADVANCED_LEAD_SCORING: true,
  LEAD_ASSIGNMENT_AUTOMATION: true,
  CONTACT_RELATIONSHIP_MAPPING: true,
  AI_PREDICTIVE_SCORING: true,        // New: AI predictive scoring
  AI_NEXT_BEST_ACTION: true,          // New: AI next best action suggestions
  AI_ANOMALY_DETECTION: true,         // New: Anomaly detection in analytics
  
  // Communication & Outreach
  EMAIL_CAMPAIGNS: true,
  SOCIAL_MEDIA_SCHEDULER: false, // Not implemented yet
  COMMUNICATION_HUB: true,
  CHANNEL_OPTIMIZATION: true,        // New: Channel optimization
  AI_MULTICHANNEL_PERSONALIZATION: true, // New: AI-generated personalized messages
  
  // Automation & Workflows
  ADVANCED_WORKFLOWS: false, // Not implemented yet
  DEAL_STAGE_AUTOMATION: true,
  NURTURING_SEQUENCES: false, // Not implemented yet
  AI_WORKFLOW_ASSISTANT: true,       // New: AI-assisted workflow builder
  WORKFLOW_DUPLICATION: true,        // New: One-click workflow duplication
  
  // Scheduling & Calendar
  ADVANCED_CALENDAR: true,
  APPOINTMENT_BOOKING: true,
  SMART_SCHEDULING: true,            // New: Smart timezone-aware scheduling
  AUTO_MEETING_LINKS: true,          // New: Auto-generation of meeting links
  AI_REMINDERS: true,                // New: AI personalized reminders
  
  // Pipeline & Sales
  SALES_FORECASTING: false, // Not implemented yet
  DEAL_INTELLIGENCE: false, // Not implemented yet
  DYNAMIC_PIPELINE_SCORING: true,    // New: Dynamic pipeline probability
  PREDICTIVE_DEAL_SCORING: true,     // New: Predictive deal scoring
  AI_DEAL_NUDGES: true,              // New: AI-driven deal nudges
  
  // Reporting & Analytics
  ADVANCED_ANALYTICS: false, // Not implemented yet
  LIVE_ACTIVITY_FEED: false, // Not implemented yet
  PERFORMANCE_ANALYTICS: false, // Not implemented yet
  AI_INSIGHTS: true,                 // New: AI-generated insights
  INTERACTIVE_ANALYTICS: true,       // New: Interactive drill-down analytics
  PRESENTATION_REPORTS: true,        // New: Presentation-ready reports
  
  // UI/UX Enhancements
  DRAGGABLE_WIDGETS: true,           // New: Resizable, draggable widgets
  COLOR_CODED_VISUALS: true,         // New: Color-coded visual cues
  MOBILE_OPTIMIZED: true,            // New: Mobile-optimized layout
  
  // Multi-account & White-label
  MULTI_TENANT: false, // Not implemented yet
  AGENCY_DASHBOARD: false, // Not implemented yet
  SUB_ACCOUNT_ONBOARDING: true,      // New: Sub-account onboarding automation
  WHITE_LABEL_BRANDING: true,        // New: Custom branding features
  SAAS_ARCHITECTURE: true,           // New: SaaS-ready architecture
  
  // AI Tools
  AI_COPILOT: false, // Not implemented yet
  AI_CONTENT_GENERATION: false, // Not implemented yet
};

// Check if a feature is enabled
export const isFeatureEnabled = (feature: keyof typeof FEATURE_FLAGS): boolean => {
  return FEATURE_FLAGS[feature] || false;
};

// Toggle feature (for development/testing)
export const toggleFeature = (feature: keyof typeof FEATURE_FLAGS): void => {
  if (process.env.NODE_ENV === 'development') {
    FEATURE_FLAGS[feature] = !FEATURE_FLAGS[feature];
    console.log(`Feature ${feature} toggled to ${FEATURE_FLAGS[feature]}`);
  }
};