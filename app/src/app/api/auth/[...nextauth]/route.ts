import NextAuth from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const handler = NextAuth(authOptions);

// Wrap handlers with error handling
const wrappedHandler = async (req: Request, context: any) => {
  try {
    return await handler(req, context);
  } catch (error) {
    console.error('NextAuth API Error:', error);
    return new Response(
      JSON.stringify({ error: 'Authentication service unavailable' }), 
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );
  }
};

export { wrappedHandler as GET, wrappedHandler as POST };

// Add error handling for the API route
export async function OPTIONS() {
  return new Response(null, { 
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  });
}
