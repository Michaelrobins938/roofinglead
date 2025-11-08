import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const PROTECTED_ROUTES = [
  "/dashboard",
  "/clients",
  "/pipeline",
  "/demos",
  "/deals",
  "/payouts",
  "/reports",
  "/settings",
];
const ADMIN_ONLY_ROUTES = ["/payouts", "/settings"];
const AI_WEBHOOK_ROUTE = "/api/ai-voice-call-webhook";

export async function middleware(req: NextRequest) {
  // Check if this is the AI Voice Agent webhook route
  if (req.nextUrl.pathname === AI_WEBHOOK_ROUTE) {
    // Verify the authorization header for AI webhook calls
    const authHeader = req.headers.get('authorization');
    const expectedApiKey = process.env.AI_WEBHOOK_SECRET;
    
    if (expectedApiKey && authHeader !== `Bearer ${expectedApiKey}`) {
      return new Response('Unauthorized', { status: 401 });
    }
    
    // Allow the request to continue if properly authenticated
    return NextResponse.next();
  }
  
  // Temporarily disabled for demo deployment (for other routes)
  return NextResponse.next();
  
  /* Original middleware code - re-enable for production
  const url = new URL(req.url);

  if (!PROTECTED_ROUTES.some((route) => url.pathname.startsWith(route))) {
    return NextResponse.next();
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (ADMIN_ONLY_ROUTES.some((route) => url.pathname.startsWith(route)) && (token as any).role !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard?denied=admin", req.url));
  }

  if (url.pathname.startsWith("/payouts") && !["ADMIN", "CLOSER"].includes(((token as any).role as string) || "")) {
    return NextResponse.redirect(new URL("/dashboard?denied=payouts", req.url));
  }

  return NextResponse.next();
  */
}

export const config = {
  matcher: [
    "/((?!_next|api|static|images|favicon|login).*)",
    "/api/ai-voice-call-webhook",  // Include our webhook in middleware
  ],
};
