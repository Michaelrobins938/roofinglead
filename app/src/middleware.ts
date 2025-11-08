import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function middleware(request: NextRequest) {
  try {
    // Extract tenant information from subdomain or custom domain
    const hostname = request.headers.get('host');
    if (!hostname) {
      return NextResponse.next();
    }

    // Remove port if present (for local development)
    const cleanHostname = hostname.replace(/:\d+$/, '');

    let tenantId: string | null = null;
    let subdomain: string | null = null;

    // Check if this is a custom domain or subdomain
    const hostParts = cleanHostname.split('.');

    // For custom domains (e.g., client1.myapp.com or myclient.com)
    if (hostParts.length >= 2) {
      try {
        // Try to find tenant by domain
        const domainTenant = await prisma.tenant.findFirst({
          where: {
            OR: [
              { subdomain: hostParts[0] }, // For subdomain.myapp.com
              { subdomain: cleanHostname }  // For custom domain
            ],
            isActive: true
          },
          select: { id: true, subdomain: true, settings: true }
        });

        if (domainTenant) {
          tenantId = domainTenant.id;
          subdomain = domainTenant.subdomain;
        }
      } catch (dbError) {
        // If database query fails, continue without tenant context
        console.warn('Database query failed in middleware:', dbError);
      }
    }

    // Clone the request headers to modify them
    const requestHeaders = new Headers(request.headers);

    // Add tenant context to request headers
    if (tenantId) {
      requestHeaders.set('x-tenant-id', tenantId);
      requestHeaders.set('x-tenant-subdomain', subdomain || '');
    }

    // Create a new response with the updated headers
    const response = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });

    // Set tenant-related headers in the response as well
    if (tenantId) {
      response.headers.set('x-tenant-id', tenantId);
      response.headers.set('x-tenant-subdomain', subdomain || '');
    }

    return response;
  } catch (error) {
    // If anything fails in middleware, continue with the request
    console.error('Middleware error:', error);
    return NextResponse.next();
  }
}

// Apply middleware to all routes that require tenant context
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
