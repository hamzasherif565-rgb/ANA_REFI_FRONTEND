import { createServerFn } from "@tanstack/react-start";
import { getApiBaseUrl } from "@/lib/apiBaseUrl";

export type PlatformStats = {
  travelers: number;
  hosts: number;
  bookings: number;
  volunteers: number;
  listings: number;
  competitions: number;
};
const apiBase = getApiBaseUrl();

export const getPlatformStats = createServerFn({ method: "GET" }).handler(
  async (): Promise<PlatformStats> => {
    const response = await fetch(`${apiBase}/stats`, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Could not load platform statistics (${response.status})`);
    const result = (await response.json()) as { data: PlatformStats };
    return result.data;
  },
);
