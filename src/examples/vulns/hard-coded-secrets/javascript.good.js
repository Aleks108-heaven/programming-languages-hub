export function headers() {
  const key = process.env.API_KEY; // server only: a browser shows all its code
  if (!key) throw new Error("API_KEY is not set");
  return { Authorization: `Bearer ${key}` };
}
