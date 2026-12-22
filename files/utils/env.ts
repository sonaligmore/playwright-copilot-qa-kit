export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is not set. Add it to .env locally or to CI secrets.`);
  }
  return value;
}
