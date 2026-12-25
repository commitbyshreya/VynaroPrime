import { createServerFn } from "@tanstack/react-start";
import type { AdminProperty } from "./properties";

// Only the admin panel's public listings are exposed; callers cannot choose a URL.
export const getPublicListings = createServerFn({ method: "GET" }).handler(async () => {
  const configuredUrl: unknown = import.meta.env["VITE_ADMIN_API_URL"];
  if (typeof configuredUrl !== "string" || !configuredUrl.trim()) {
    throw new Error("Admin API URL is not configured");
  }
  const url = configuredUrl.trim().replace(/\/+$/, "");
  const response = await fetch(`${url}/api/properties/public`, {
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error("Admin listings unavailable");
  const records: unknown = await response.json();
  if (!Array.isArray(records)) throw new Error("Invalid admin listings response");
  return records as AdminProperty[];
});