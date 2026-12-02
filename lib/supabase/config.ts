export type SupabaseConfig =
  | {
      configured: true;
      url: string;
      publishableKey: string;
    }
  | {
      configured: false;
      error: string;
    };

export function getSupabaseConfig(): SupabaseConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url && !publishableKey) {
    return {
      configured: false,
      error:
        "Authentication is not configured yet. Add the Supabase URL and publishable key to the site environment.",
    };
  }

  if (!url || !publishableKey) {
    return {
      configured: false,
      error:
        "Authentication configuration is incomplete. Set both the Supabase URL and publishable key.",
    };
  }

  try {
    const parsedUrl = new URL(url);
    if (
      parsedUrl.protocol !== "https:" &&
      !(parsedUrl.protocol === "http:" && parsedUrl.hostname === "localhost")
    ) {
      throw new Error("Invalid Supabase URL protocol.");
    }
  } catch {
    return {
      configured: false,
      error: "The Supabase URL is invalid.",
    };
  }

  return { configured: true, url, publishableKey };
}

export function getSiteOrigin(): string | null {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (!configuredUrl && process.env.NODE_ENV === "development") {
    return "http://localhost:3000";
  }

  if (!configuredUrl) {
    return null;
  }

  try {
    const url = new URL(configuredUrl);
    if (
      url.protocol !== "https:" &&
      !(process.env.NODE_ENV === "development" &&
        url.protocol === "http:" &&
        url.hostname === "localhost")
    ) {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

export function safeRedirectPath(
  value: string | null | undefined,
  fallback = "/",
): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return fallback;
  }

  try {
    const url = new URL(value, "https://local.invalid");
    if (
      url.origin !== "https://local.invalid" ||
      url.pathname === "/auth/callback"
    ) {
      return fallback;
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
