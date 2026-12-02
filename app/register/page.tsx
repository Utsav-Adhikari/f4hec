import Link from "next/link";
import SiteHeader from "../site-header";
import { RegisterForm } from "../auth/auth-forms";

export default function RegisterPage() {
  return (
    <>
      <SiteHeader />
      <main className="auth-page">
        <section className="auth-card" aria-labelledby="register-title">
          <p className="eyebrow">DX Travel by Fred</p>
          <h1 id="register-title">Create your account</h1>
          <p className="auth-description">
            Register with your email address and a password.
          </p>
          <RegisterForm />
          <p className="auth-switch">
            Already have an account? <Link href="/login">Login</Link>
          </p>
        </section>
      </main>
    </>
  );
}
