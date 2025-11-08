import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export type Role = "ADMIN" | "SETTER" | "CLOSER";

export async function requireRole(roles: Role[] = ["ADMIN"]) {
  const session = await getServerSession(authOptions);
  const userRole = (session?.user as { role?: Role } | null)?.role;
  if (!session?.user || !userRole || !roles.includes(userRole)) {
    throw new Error("Unauthorized");
  }
  return session;
}
