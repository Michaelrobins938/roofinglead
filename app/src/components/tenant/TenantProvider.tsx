// src/components/tenant/TenantProvider.tsx

'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getTenantBranding, isFeatureEnabled } from '@/lib/tenant';

interface TenantContextType {
  branding: {
    name: string;
    logoUrl: string;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    theme: string;
  };
  features: Record<string, boolean>;
  isLoaded: boolean;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function TenantProvider({ children }: { children: ReactNode }) {
  const [branding, setBranding] = useState<TenantContextType['branding']>({
    name: 'Forsythe Dashboard',
    logoUrl: '/logo.svg',
    primaryColor: '#3b82f6',
    secondaryColor: '#64748b',
    accentColor: '#10b981',
    theme: 'default'
  });
  
  const [features, setFeatures] = useState<Record<string, boolean>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadTenantData() {
      try {
        // Load tenant branding
        const tenantBranding = await getTenantBranding();
        setBranding(tenantBranding);

        // Load feature flags
        const featureFlags: Record<string, boolean> = {};
        const featureKeys = ['ai_revenue_engine', 'advanced_reporting', 'workflow_builder', 'lead_scoring'];
        
        for (const featureKey of featureKeys) {
          featureFlags[featureKey] = await isFeatureEnabled(featureKey);
        }
        
        setFeatures(featureFlags);
        setIsLoaded(true);
      } catch (error) {
        console.error('Error loading tenant data:', error);
        // Use defaults but mark as loaded
        setIsLoaded(true);
      }
    }

    loadTenantData();
  }, []);

  // Dynamically update CSS variables for theming
  useEffect(() => {
    if (isLoaded) {
      const root = document.documentElement;
      root.style.setProperty('--primary', branding.primaryColor);
      root.style.setProperty('--secondary', branding.secondaryColor);
      root.style.setProperty('--accent', branding.accentColor);
      document.title = `${branding.name} Dashboard`;
    }
  }, [branding, isLoaded]);

  return (
    <TenantContext.Provider value={{ branding, features, isLoaded }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
}