export function sessionCookie(sessionId) {
  const parts = [
    `session=${encodeURIComponent(sessionId)}`,
    "Path=/",
    "Max-Age=3600",
    "HttpOnly",
    "Secure",
    "SameSite=None", // [bug]
  ];
  return parts.join("; ");
}
