const ALLOWED_HOSTS = new Set(["images.example.com"]);

export async function fetchAvatar(input) {
  const url = new URL(input);
  if (url.protocol !== "https:" || !ALLOWED_HOSTS.has(url.hostname)) {
    throw new Error("host not allowed");
  }
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(5000) });
  return response.arrayBuffer();
}
