import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import SiteHeader from "../site-header";
import { LoginForm } from "../auth/auth-forms";
import { getAdminSession } from "../../lib/admin-auth";

type LoginPageProps = {
  searchParams: Promise<{
    confirmed?: string;
    error?: string;
    next?: string;
    passwordUpdated?: string;
    signOut?: string;
  }>;
};

function LoginNotices({
  confirmed,
  error,
  passwordUpdated,
  signOut,
}: {
  confirmed?: string;
  error?: string;
  passwordUpdated?: string;
  signOut?: string;
}) {
  if (error === "callback") {
    return (
      <p className="auth-feedback auth-feedback--error" role="alert">
        The sign-in link could not be verified. Please try again.
      </p>
    );
  }
  if (error === "configuration") {
    return (
      <p className="auth-feedback auth-feedback--error" role="alert">
        Authentication is not configured yet. Please try again later.
      </p>
    );
  }
  if (confirmed === "1") {
    return (
      <p className="auth-feedback auth-feedback--success" role="status">
        Your email is confirmed. You can now sign in.
      </p>
    );
  }
  if (passwordUpdated === "1") {
    return (
      <p className="auth-feedback auth-feedback--success" role="status">
        Your password has been updated. Sign in with your new password.
      </p>
    );
  }
  if (signOut === "1") {
    return (
      <p className="auth-feedback auth-feedback--success" role="status">
        You have been signed out.
      </p>
    );
  }
  return null;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  return (
    <>
      <LoginNotices
        confirmed={params.confirmed}
        error={params.error}
        passwordUpdated={params.passwordUpdated}
        signOut={params.signOut}
      />
      <LoginForm next={params.next || "/dashboard"} />
    </>
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return <LoginPageContent searchParams={searchParams} />;
}

async function LoginPageContent({ searchParams }: LoginPageProps) {
  const session = await getAdminSession();
  if (session) {
    redirect("/dashboard");
  }

  return (
    <>
      <SiteHeader />
      <main className="auth-page">
        <section className="auth-card" aria-labelledby="login-title">
          <p className="eyebrow">DX Travel by Fred</p>
          <h1 id="login-title">Welcome Back!</h1>
          <p className="auth-description">
            Sign in to continue to your account.
          </p>
          <Suspense fallback={<p className="auth-loading">Loading sign-in…</p>}>
            <LoginContent searchParams={searchParams} />
          </Suspense>
          <p className="auth-switch">
            Don&apos;t have an account? <Link href="/register">Register</Link>
          </p>
        </section>
      </main>
    </>
  );
}
