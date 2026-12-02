import Link from "next/link";
import SiteHeader from "../site-header";
import { ForgotPasswordForm } from "../auth/auth-forms";

export default function ForgotPasswordPage() {
  return (
    <>
      <SiteHeader />
      <main className="auth-page">
        <section className="auth-card" aria-labelledby="forgot-title">
          <p className="eyebrow">Account recovery</p>
          <h1 id="forgot-title">Reset your password</h1>
          <p className="auth-description">
            Enter your email and we&apos;ll send a secure reset link if an
            account is registered with it.
          </p>
          <ForgotPasswordForm />
          <p className="auth-switch">
            Remembered your password? <Link href="/login">Back to login</Link>
          </p>
        </section>
      </main>
    </>
  );
}
