"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  register,
  requestPasswordReset,
  signIn,
  signOut,
  signInWithGoogle,
  updatePassword,
} from "./actions";

function FormFeedback({
  error,
  message,
}: {
  error?: string;
  message?: string;
}) {
  if (error) {
    return (
      <p className="auth-feedback auth-feedback--error" role="alert">
        {error}
      </p>
    );
  }

  if (message) {
    return (
      <p className="auth-feedback auth-feedback--success" role="status">
        {message}
      </p>
    );
  }

  return null;
}

export function LoginForm({ next = "/dashboard" }: { next?: string }) {
  const [state, action, pending] = useActionState(signIn, undefined);
  const [googleState, googleAction, googlePending] = useActionState(
    signInWithGoogle,
    undefined,
  );

  return (
    <>
      <form action={action} className="auth-form">
        <input name="next" type="hidden" value={next} />
        <label className="auth-field">
          <span>Email</span>
          <input
            autoComplete="email"
            name="email"
            required
            type="email"
          />
        </label>
        <label className="auth-field">
          <span>Password</span>
          <input
            autoComplete="current-password"
            minLength={8}
            name="password"
            required
            type="password"
          />
        </label>
        <div className="auth-form-meta">
          <Link href="/forgot-password">Forgot password?</Link>
        </div>
        <FormFeedback error={state?.error} message={state?.message} />
        <button className="auth-submit" disabled={pending} type="submit">
          {pending ? "Signing in…" : "Login"}
        </button>
      </form>

      <div className="auth-divider"><span>or</span></div>
      <form action={googleAction}>
        <input name="next" type="hidden" value={next} />
        <FormFeedback
          error={googleState?.error}
          message={googleState?.message}
        />
        <button
          className="auth-google"
          disabled={googlePending}
          type="submit"
        >
          <svg aria-hidden="true" viewBox="0 0 48 48">
            <path
              fill="#4285F4"
              d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"
            />
            <path
              fill="#34A853"
              d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"
            />
            <path
              fill="#FBBC05"
              d="M12.6 27.7a12 12 0 0 1 0-7.4V15H5.8a20 20 0 0 0 0 18Z"
            />
            <path
              fill="#EA4335"
              d="M24 11.9c3 0 5.6 1 7.7 3l5.8-5.8C34 5.8 29.5 4 24 4A20 20 0 0 0 5.8 15l6.8 5.3c1.6-4.8 6.1-8.4 11.4-8.4Z"
            />
          </svg>
          {googlePending ? "Connecting…" : "Sign in with Google"}
        </button>
      </form>
    </>
  );
}

export function SignOutForm() {
  return (
    <form action={signOut}>
      <button className="auth-submit" type="submit">Sign out</button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, undefined);

  return (
    <form action={action} className="auth-form">
      <label className="auth-field">
        <span>Email</span>
        <input autoComplete="email" name="email" required type="email" />
      </label>
      <label className="auth-field">
        <span>Password</span>
        <input
          autoComplete="new-password"
          minLength={8}
          name="password"
          required
          type="password"
        />
      </label>
      <FormFeedback error={state?.error} message={state?.message} />
      <button className="auth-submit" disabled={pending} type="submit">
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(
    requestPasswordReset,
    undefined,
  );

  return (
    <form action={action} className="auth-form">
      <label className="auth-field">
        <span>Email</span>
        <input autoComplete="email" name="email" required type="email" />
      </label>
      <FormFeedback error={state?.error} message={state?.message} />
      <button className="auth-submit" disabled={pending} type="submit">
        {pending ? "Sending link…" : "Send reset link"}
      </button>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, undefined);

  return (
    <form action={action} className="auth-form">
      <label className="auth-field">
        <span>New password</span>
        <input
          autoComplete="new-password"
          minLength={8}
          name="password"
          required
          type="password"
        />
      </label>
      <label className="auth-field">
        <span>Confirm new password</span>
        <input
          autoComplete="new-password"
          minLength={8}
          name="passwordConfirmation"
          required
          type="password"
        />
      </label>
      <FormFeedback error={state?.error} message={state?.message} />
      <button className="auth-submit" disabled={pending} type="submit">
        {pending ? "Updating password…" : "Update password"}
      </button>
    </form>
  );
}
