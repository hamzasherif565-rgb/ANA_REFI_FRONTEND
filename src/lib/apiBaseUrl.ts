const DEFAULT_API_BASE_URL = "https://ana-refi-backend.ethiodeploy.xyz/api/v1";

/** Keep server functions aligned with the canonical public backend hostname. */
export function getApiBaseUrl(): string {
  const configuredBase =
    process.env.API_BASE_URL || process.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL;

  return configuredBase
    .trim()
    .replace(/\.ethiodeploy\.app(?=\/|$)/i, ".ethiodeploy.xyz")
    .replace(/\/$/, "");
}
