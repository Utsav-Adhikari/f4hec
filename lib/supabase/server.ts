import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SupabaseConfig } from "./config";

export async function createSupabaseServerClient(
  config: Extract<SupabaseConfig, { configured: true }>,
) {
  const cookieStore = await cookies();

  return createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options);
        });
      },
    },
  });
}
