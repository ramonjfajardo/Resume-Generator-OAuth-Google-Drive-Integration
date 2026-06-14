export function isPerUserDriveAuthEnabledClient() {
  return process.env.NEXT_PUBLIC_PER_USER_DRIVE_AUTH === "1";
}
