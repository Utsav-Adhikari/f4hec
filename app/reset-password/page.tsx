import Link from "next/link";
import SiteHeader from "../site-header";
import { ResetPasswordForm } from "../auth/auth-forms";

export default function ResetPasswordPage() {
  return (
    <>
      <SiteHeader />
      <main className="auth-page">
        <section className="auth-card" aria-labelledby="reset-title">
          <p className="eyebrow">Account recovery</p>
          <h1 id="reset-title">Choose a new password</h1>
          <p className="auth-description">
            Use at least 8 characters. This page must be opened from your
            password reset email.
          </p>
          <ResetPasswordForm />
          <p className="auth-switch">
            Need a fresh link? <Link href="/forgot-password">Request a reset</Link>
          </p>
        </section>
      </main>
    </>
  );
}
