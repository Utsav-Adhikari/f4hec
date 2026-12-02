"use server";

import { redirect } from "next/navigation";
import {
  getSiteOrigin,
  getSupabaseConfig,
  safeRedirectPath,
} from "../../lib/supabase/config";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  checkAdminCredentials,
  createAdminSession,
} from "../../lib/admin-auth";

export type AuthFormState = {
  error?: string;
  message?: string;
} | undefined;

function getField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function validEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function signIn(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = getField(formData, "email");
  const passwordValue = formData.get("password");
  const password = typeof passwordValue === "string" ? passwordValue : "";
  const next = safeRedirectPath(getField(formData, "next"), "/dashboard");

  if (!validEmail(email) || !password) {
    return { error: "Enter a valid email address and password." };
  }

  if (await checkAdminCredentials(email, password)) {
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE, await createAdminSession(email), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    redirect(next);
  }

  const config = getSupabaseConfig();
  if (!config.configured) {
    return { error: config.error };
  }

  const supabase = await createSupabaseServerClient(config);
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { error: "We could not sign you in with those details." };
  }

  redirect(next);
}

export async function signInWithGoogle(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const config = getSupabaseConfig();
  if (!config.configured) {
    return { error: config.error };
  }

  const siteOrigin = getSiteOrigin();
  if (!siteOrigin) {
    return {
      error:
        "Set NEXT_PUBLIC_SITE_URL to this website's HTTPS URL before using Google sign-in.",
    };
  }

  const next = safeRedirectPath(getField(formData, "next"), "/account");
  const callbackUrl = new URL("/auth/callback", siteOrigin);
  callbackUrl.searchParams.set("next", next);

  const supabase = await createSupabaseServerClient(config);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callbackUrl.toString() },
  });

  if (error || !data.url) {
    return { error: "Google sign-in could not be started. Please try again." };
  }

  redirect(data.url);
}

export async function register(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = getField(formData, "email");
  const passwordValue = formData.get("password");
  const password = typeof passwordValue === "string" ? passwordValue : "";

  if (!validEmail(email)) {
    return { error: "Enter a valid email address." };
  }
  if (password.length < 8) {
    return { error: "Your password must be at least 8 characters long." };
  }

  const config = getSupabaseConfig();
  if (!config.configured) {
    return { error: config.error };
  }

  const siteOrigin = getSiteOrigin();
  if (!siteOrigin) {
    return {
      error:
        "Set NEXT_PUBLIC_SITE_URL to this website's HTTPS URL before creating an account.",
    };
  }

  const callbackUrl = new URL("/auth/callback", siteOrigin);
  callbackUrl.searchParams.set("next", "/login?confirmed=1");

  const supabase = await createSupabaseServerClient(config);
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: callbackUrl.toString() },
  });

  if (error) {
    return { error: "We could not create an account with those details." };
  }

  if (data.session) {
    redirect("/account");
  }

  return {
    message:
      "If this email can be registered, a confirmation link will arrive in your inbox.",
  };
}

export async function requestPasswordReset(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = getField(formData, "email");
  if (!validEmail(email)) {
    return { error: "Enter a valid email address." };
  }

  const config = getSupabaseConfig();
  if (!config.configured) {
    return { error: config.error };
  }

  const siteOrigin = getSiteOrigin();
  if (!siteOrigin) {
    return {
      error:
        "Set NEXT_PUBLIC_SITE_URL to this website's HTTPS URL before requesting a password reset.",
    };
  }

  const callbackUrl = new URL("/auth/callback", siteOrigin);
  callbackUrl.searchParams.set("next", "/reset-password");

  const supabase = await createSupabaseServerClient(config);
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: callbackUrl.toString(),
  });

  if (error) {
    return { error: "We could not send a reset link. Please try again later." };
  }

  return {
    message:
      "If an account exists for that email, a password reset link will arrive in your inbox.",
  };
}

export async function updatePassword(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const passwordValue = formData.get("password");
  const password = typeof passwordValue === "string" ? passwordValue : "";
  const confirmationValue = formData.get("passwordConfirmation");
  const passwordConfirmation =
    typeof confirmationValue === "string" ? confirmationValue : "";

  if (password.length < 8) {
    return { error: "Your password must be at least 8 characters long." };
  }
  if (password !== passwordConfirmation) {
    return { error: "The passwords do not match." };
  }

  const config = getSupabaseConfig();
  if (!config.configured) {
    return { error: config.error };
  }

  const supabase = await createSupabaseServerClient(config);
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return {
      error: "This reset link may have expired. Request a new password reset link.",
    };
  }

  redirect("/login?passwordUpdated=1");
}

export async function signOut(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);

  const config = getSupabaseConfig();
  if (!config.configured) {
    redirect("/login?signOut=1");
  }

  const supabase = await createSupabaseServerClient(config);
  const { error } = await supabase.auth.signOut();
  if (error) {
    redirect("/account?logoutError=1");
  }

  redirect("/login?signOut=1");
}
