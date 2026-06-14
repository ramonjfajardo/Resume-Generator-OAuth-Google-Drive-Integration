import { signIn, signOut, useSession } from "next-auth/react";
import { isPerUserDriveAuthEnabledClient } from "@/lib/per-user-auth-client";

/** Header sign-in / sign-out for per-user Google Drive uploads. */
export default function GoogleSignInBar({ colors }) {
  const { data: session, status } = useSession();

  if (!isPerUserDriveAuthEnabledClient()) {
    return null;
  }

  if (status === "loading") {
    return null;
  }

  const buttonStyle = {
    display: "inline-flex",
    alignItems: "center",
    padding: "6px 12px",
    fontSize: "12px",
    fontWeight: "500",
    borderRadius: "6px",
    cursor: "pointer",
    border: `1px solid ${colors.cardBorder}`,
    background: colors.cardBg,
    color: colors.text,
  };

  if (session?.user) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: "8px",
          marginBottom: "12px",
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontSize: "12px", color: colors.textSecondary }}>
          Signed in as {session.user.email || session.user.name}
        </span>
        <button type="button" style={buttonStyle} onClick={() => signOut({ callbackUrl: "/" })}>
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "12px" }}>
      <button
        type="button"
        style={{
          ...buttonStyle,
          color: colors.infoText,
          background: colors.infoBg,
          border: `1px solid ${colors.infoText}`,
        }}
        onClick={() => signIn("google", { callbackUrl: typeof window !== "undefined" ? window.location.pathname : "/" })}
      >
        Sign in with Google
      </button>
    </div>
  );
}
