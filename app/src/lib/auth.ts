import type { NextAuthOptions } from "next-auth";
import type { JWT } from "next-auth/jwt";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "../lib/prisma";
import bcrypt from "bcrypt";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || "fallback-secret-for-development",
  session: { strategy: "jwt" },
  useSecureCookies: process.env.NODE_ENV === "production",
  providers: [
    Credentials({
      name: "Email and Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const email = credentials?.email?.toLowerCase().trim();
          const password = credentials?.password ?? "";
          if (!email || !password) return null;
          const user = await prisma.user.findUnique({ where: { email } });
          if (!user || !user.password) return null;
          const ok = await bcrypt.compare(password, user.password);
          if (!ok) return null;
          return { id: user.id, email: user.email ?? undefined, name: user.name ?? undefined, role: user.role };
        } catch (error) {
          console.error('Auth error:', error);
          return null;
        }
      },
    }),
  ],
  pages: { signIn: "/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as { id: string; role?: string };
        const t = token as JWT & { id?: string; role?: string };
        t.id = u.id;
        t.role = u.role;
        return t;
      }
      return token as JWT & { id?: string; role?: string };
    },
    async session({ session, token }) {
      if (session.user && token) {
        (session.user as typeof session.user & { id?: string; role?: string }).id = (token as JWT & { id?: string }).id;
        (session.user as typeof session.user & { id?: string; role?: string }).role = (token as JWT & { role?: string }).role;
      }
      return session;
    },
  },
  events: {
    async signIn({ user, account, profile }) {
      console.log('Sign in event:', { userId: user.id, email: user.email });
    },
    async signOut({ session, token }) {
      console.log('Sign out event:', { userId: token?.id });
    },
  },
  debug: process.env.NODE_ENV === 'development',
  logger: {
    error(code, metadata) {
      console.error('NextAuth Error:', code, metadata);
    },
    warn(code) {
      console.warn('NextAuth Warning:', code);
    },
    debug(code, metadata) {
      if (process.env.NODE_ENV === 'development') {
        console.log('NextAuth Debug:', code, metadata);
      }
    }
  }
};
