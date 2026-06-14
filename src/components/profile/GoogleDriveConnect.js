import { useEffect, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { isPerUserDriveAuthEnabledClient } from "@/lib/per-user-auth-client";

/** Drive connect prompt — sign in with Google when per-user auth is enabled. */
export default function GoogleDriveConnect({ colors }) {
  const { data: session, status } = useSession();
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    if (status === "loading") return;
    if (isPerUserDriveAuthEnabledClient() && !session?.user) {
      setBanner({
        type: "signin",
        perUserAuth: true,
        message: "Sign in with Google to upload PDFs to the shared Drive folder.",
      });
      return;
    }

    fetch("/api/google-drive/status")
      .then((r) => r.json())
      .then((s) => {
        if (s?.mode === "oauth_pending") {
          setBanner({
            type: "connect",
            perUserAuth: Boolean(s.perUserAuth),
            message: s.perUserAuth
              ? "Sign in with Google to connect Drive."
              : "Connect Google Drive to upload PDFs.",
          });
        } else if (s?.mode === "oauth" && s?.oauthTokenValid === false) {
          setBanner({
            type: "reconnect",
            perUserAuth: Boolean(s.perUserAuth),
            message:
              s.oauthTokenError ||
              s.refreshTokenExpiryHint ||
              "Google Drive token expired. Sign in with Google again.",
          });
        } else if (s?.mode === "oauth" && s?.needsRenewalSoon) {
          setBanner({
            type: "renew",
            perUserAuth: Boolean(s.perUserAuth),
            message:
              s.refreshTokenExpiryHint ||
              `Drive token is ${s.oauthTokenAgeDays} day(s) old. Sign in again before day ${s.testingRefreshTokenLifetimeDays} (Testing OAuth).`,
          });
        } else {
          setBanner(null);
        }
      })
      .catch(() => setBanner(null));
  }, [session?.user, status]);

  if (!banner) return null;

  const label =
    banner.type === "signin"
      ? "Sign in with Google"
      : banner.type === "reconnect"
        ? "Sign in again"
        : banner.type === "renew"
          ? "Renew Drive (before 7 days)"
          : banner.type === "connect" && session?.user
            ? "Reconnect Drive"
            : banner.type === "connect"
              ? "Sign in with Google"
              : "Connect Drive";

  const useSignIn =
    banner.perUserAuth ||
    banner.type === "signin" ||
    banner.type === "reconnect" ||
    banner.type === "renew" ||
    (banner.type === "connect" && !session?.user);

  const buttonStyle = {
    display: "inline-flex",
    alignItems: "center",
    marginBottom: "12px",
    padding: "6px 12px",
    fontSize: "12px",
    fontWeight: "500",
    color: colors.infoText,
    background: colors.infoBg,
    border: `1px solid ${colors.infoText}`,
    borderRadius: "6px",
    cursor: "pointer",
  };

  if (useSignIn) {
    return (
      <button
        type="button"
        onClick={() => signIn("google", { callbackUrl: window.location.pathname })}
        style={buttonStyle}
      >
        {label}
      </button>
    );
  }

  return (
    <a href="/api/google-drive/auth" style={{ ...buttonStyle, textDecoration: "none" }}>
      {label}
    </a>
  );
}
