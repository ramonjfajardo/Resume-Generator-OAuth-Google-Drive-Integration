import { getGoogleDriveStatus } from "@/lib/google-drive";
import { getAuthSession } from "@/lib/auth";

/** GET — whether My Drive upload is ready for the signed-in user (for UI). */
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const session = await getAuthSession(req, res);
    const userId = session?.user?.id ?? null;
    const status = await getGoogleDriveStatus({
      userId,
      signedIn: Boolean(session?.user),
      userEmail: session?.user?.email ?? null,
    });
    res.status(200).json(status);
  } catch (err) {
    console.error("[google-drive/status]", err);
    res.status(500).json({ error: err.message || String(err) });
  }
}
