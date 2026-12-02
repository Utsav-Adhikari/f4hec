import { NextResponse, type NextRequest } from "next/server";
import {
  getSupabaseConfig,
  safeRedirectPath,
} from "../../../lib/supabase/config";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const next = safeRedirectPath(requestUrl.searchParams.get("next"));
  const code = requestUrl.searchParams.get("code");
  const config = getSupabaseConfig();

  if (!config.configured) {
    return NextResponse.redirect(
      new URL("/login?error=configuration", requestUrl.origin),
    );
  }
  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=callback", requestUrl.origin),
    );
  }

  const supabase = await createSupabaseServerClient(config);
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(
      new URL("/login?error=callback", requestUrl.origin),
    );
  }

  return NextResponse.redirect(new URL(next, requestUrl.origin));
}
