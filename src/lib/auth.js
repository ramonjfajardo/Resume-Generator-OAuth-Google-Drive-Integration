import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth-options";

export async function getAuthSession(req, res) {
  return getServerSession(req, res, authOptions);
}

export async function requireAuthSession(req, res) {
  const session = await getAuthSession(req, res);
  if (!session?.user?.id) {
    res.status(401).json({ error: "Sign in with Google to continue." });
    return null;
  }
  return session;
}
