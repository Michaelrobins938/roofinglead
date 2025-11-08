// src/lib/tenant.ts

// Function to get tenant ID from cookies or localStorage (client-side compatible)
export function getCurrentTenantId(): string | null {
  if (typeof window !== 'undefined') {
    // Client-side: check localStorage or cookies
    const tenantId = localStorage.getItem('tenantId') || 
                    document.cookie.split('; ').find(row => row.startsWith('tenantId='))?.split('=')[1];
    return tenantId || null;
  }
  return null;
}

// Server-side function for API routes and server components to get tenant ID
export async function getServerSideTenantId(headers?: Headers): Promise<string | null> {
  if (typeof window !== 'undefined') {
    // This should only be called from server-side code
    console.warn('getServerSideTenantId called from client-side context');
    return null;
  }
  
  // Get tenant ID from headers (set by middleware)
  if (headers) {
    return headers.get('x-tenant-id');
  }
  
  // For Next.js server components, you can also access:
  // import { headers } from 'next/headers'
  // const requestHeaders = headers();
  // return requestHeaders.get('x-tenant-id');
  
  return null;
}

// Helper function to get tenant-specific branding settings
export function getTenantBranding(): { 
  name: string; 
  logoUrl: string; 
  primaryColor: string; 
  secondaryColor: string; 
  accentColor: string; 
  theme: string 
} {
  // For client-side usage, we return defaults or values from localStorage
  const tenantId = getCurrentTenantId();
  
  if (tenantId) {
    // In a real implementation, you'd have a mapping of tenantId to branding
    return {
      name: localStorage.getItem('tenantName') || 'Forsythe Dashboard',
      logoUrl: localStorage.getItem('tenantLogoUrl') || '/logo.svg',
      primaryColor: localStorage.getItem('tenantPrimaryColor') || '#3b82f6',
      secondaryColor: localStorage.getItem('tenantSecondaryColor') || '#64748b',
      accentColor: localStorage.getItem('tenantAccentColor') || '#10b981',
      theme: localStorage.getItem('tenantTheme') || 'default'
    };
  }

  return {
    name: 'Forsythe Dashboard',
    logoUrl: '/logo.svg',
    primaryColor: '#3b82f6',
    secondaryColor: '#64748b',
    accentColor: '#10b981',
    theme: 'default'
  };
}

// Server-side function to get real tenant data from database (to be used in server components/api routes)
export async function getServerSideTenant(tenantId: string) {
  if (typeof window !== 'undefined') {
    // This should only be called from server-side code
    throw new Error('getServerSideTenant should only be called from server-side context');
  }
  
  // This would import the server prisma client and fetch from database
  // Importing it dynamically to avoid bundling in client
  const { serverPrisma } = await import('./server-prisma-tenant');
  
  return await serverPrisma.tenant.findUnique({
    where: { 
      id: tenantId,
      isActive: true
    },
    include: {
      tenantSettings: true
    }
  });
}

// Helper function to check if a feature is enabled for the current tenant
export function isFeatureEnabled(featureKey: string): boolean {
  // In client-side context, features are typically enabled/disabled based on localStorage or other client-side state
  const tenantId = getCurrentTenantId();
  
  if (tenantId) {
    // In a real implementation, you'd check tenant settings
    const features = JSON.parse(localStorage.getItem('tenantFeatures') || '{}');
    return features[featureKey] ?? true;
  }
  
  return true; // Default to enabled if no tenant context
}