const API_URL = process.env.API_URL ?? "http://localhost:8000";

async function getText(path: string): Promise<string> {
  const response = await fetch(API_URL + path, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) return `status ${response.status}`; // fetch doesn't throw for 404
  return response.text();
}

console.log(await getText("/greeting")); // hello
console.log(await getText("/missing")); // status 404
