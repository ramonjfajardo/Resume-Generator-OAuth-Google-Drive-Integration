import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive";

export function isPerUserDriveAuthEnabled() {
  return isDatabaseConfigured();
}

export const authOptions = {
  adapter: isDatabaseConfigured() ? PrismaAdapter(prisma) : undefined,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_OAUTH_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET ?? "",
      authorization: {
        params: {
          scope: `openid email profile ${DRIVE_SCOPE}`,
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
  ],
  session: {
    strategy: isDatabaseConfigured() ? "database" : "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  callbacks: {
    async session({ session, user, token }) {
      if (session.user) {
        session.user.id = user?.id ?? token?.sub ?? null;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
      }
      return token;
    },
  },
  events: {
    async signIn({ user, account }) {
      if (account?.provider !== "google" || !account.refresh_token || !isDatabaseConfigured()) return;
      await prisma.user.update({
        where: { id: user.id },
        data: { refreshTokenObtainedAt: new Date() },
      });
    },
  },
  pages: {
    signIn: "/",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
