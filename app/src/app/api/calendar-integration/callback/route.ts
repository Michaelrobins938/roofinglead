// src/app/api/calendar-integration/callback/route.ts

import { NextRequest, NextResponse } from 'next/server';

// This would typically be set in your environment variables
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const NEXTAUTH_URL = process.env.NEXTAUTH_URL;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');
  const state = searchParams.get('state'); // State parameter for security

  if (error) {
    console.error('OAuth error:', error);
    return NextResponse.json(
      { error: `OAuth error: ${error}` },
      { status: 400 }
    );
  }

  if (!code) {
    // Redirect to Google OAuth consent screen
    if (!GOOGLE_CLIENT_ID) {
      return NextResponse.json(
        { error: 'Google OAuth credentials not configured' },
        { status: 500 }
      );
    }

    // Generate a state parameter for security (in a real app, store this temporarily)
    const stateParam = Math.random().toString(36).substring(2, 15);
    
    const redirectUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    redirectUrl.searchParams.append('client_id', GOOGLE_CLIENT_ID);
    redirectUrl.searchParams.append('redirect_uri', `${NEXTAUTH_URL}/api/calendar-integration/callback`);
    redirectUrl.searchParams.append('response_type', 'code');
    redirectUrl.searchParams.append('scope', 'https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile');
    redirectUrl.searchParams.append('access_type', 'offline');
    redirectUrl.searchParams.append('prompt', 'consent');
    redirectUrl.searchParams.append('state', stateParam);

    return NextResponse.redirect(redirectUrl.toString());
  }

  // At this point, we have the authorization code
  // In a real implementation, you would typically redirect to a frontend page
  // that can then make an API call to complete the integration
  // For this example, we'll return a simple page that makes the API call

  return new NextResponse(`
    <html>
      <head>
        <title>Completing Calendar Integration</title>
      </head>
      <body>
        <h1>Completing Calendar Integration</h1>
        <p>Please wait while we complete the integration...</p>
        <script>
          // Send the code to the backend to complete the integration
          fetch('/api/calendar-integration', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              provider: 'GOOGLE',
              code: '${code}'
            })
          })
          .then(response => response.json())
          .then(data => {
            if (data.success) {
              document.body.innerHTML = '<h1>Success!</h1><p>Calendar integration completed successfully.</p>';
              // Optionally redirect to settings page
              setTimeout(() => {
                window.close(); // Close the popup window
              }, 2000);
            } else {
              document.body.innerHTML = '<h1>Error</h1><p>Failed to complete calendar integration: ' + data.error + '</p>';
            }
          })
          .catch(error => {
            document.body.innerHTML = '<h1>Error</h1><p>An error occurred: ' + error.message + '</p>';
          });
        </script>
      </body>
    </html>
  `, {
    headers: {
      'Content-Type': 'text/html',
    },
  });
}