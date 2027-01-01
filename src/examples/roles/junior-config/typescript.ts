// Read configuration from the environment; fail fast if it is missing
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

export const config = {
  databaseUrl: required("DATABASE_URL"),
  timeoutSeconds: Number(process.env.TIMEOUT_SECONDS ?? "5"),
};
