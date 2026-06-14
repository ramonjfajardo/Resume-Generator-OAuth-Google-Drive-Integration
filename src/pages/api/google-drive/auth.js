import { isPerUserDriveAuthEnabled } from "@/lib/auth-options";
import { createOAuth2Client, hasOAuthClientCredentials } from "@/lib/google-drive";

const SCOPES = ["https://www.googleapis.com/auth/drive"];

/**
 * GET — legacy global Drive connect, or redirect to NextAuth when per-user auth is enabled.
 */
export default function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  if (isPerUserDriveAuthEnabled()) {
    const callbackUrl = typeof req.query.callbackUrl === "string" ? req.query.callbackUrl : "/";
    return res.redirect(`/api/auth/signin/google?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  if (!hasOAuthClientCredentials()) {
    return res.status(400).send(
      "Add GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET to .env. " +
        "Create a Web application OAuth client in Google Cloud Console with redirect URI: " +
        "http://localhost:3000/api/google-drive/callback"
    );
  }

  const client = createOAuth2Client();
  const url = client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
  });

  res.redirect(url);
}
