"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Activity, Loader2, LogIn } from "lucide-react";
import { signIn } from "@/lib/auth-client";
import { apiRequest, setStoredToken } from "@/lib/api";
import { toast } from "sonner";

const DEMO_ACCOUNTS = {
  patient: {
    label: "Patient",
    email: "patient@caresync.com",
    password: "Password123!",
  },
  doctor: {
    label: "Doctor",
    email: "doctor@caresync.com",
    password: "Password123!",
  },
  admin: {
    label: "Admin",
    email: "admin@caresync.com",
    password: "Password123!",
  },
};

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const fillDemoCredentials = (type: keyof typeof DEMO_ACCOUNTS) => {
    const account = DEMO_ACCOUNTS[type];
    setEmail(account.email);
    setPassword(account.password);
    toast.info(`${account.label} demo credentials filled`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const { data, error } = await signIn.email({
        email: normalizedEmail,
        password,
      });

      if (error) {
        toast.error(error.message || "Invalid email or password");
        setLoading(false);
        return;
      }

      // ব্যাকএন্ডের সাথে সিঙ্ক করে JWT টোকেন সংগ্রহ
      const jwtRes = await apiRequest("/auth/jwt", {
        method: "POST",
        body: JSON.stringify({
          name: data?.user?.name || normalizedEmail.split("@")[0],
          email: normalizedEmail,
        }),
      });

      if (jwtRes?.token) {
        setStoredToken(jwtRes.token);
      }

      toast.success("Welcome back to CareSync!");
      router.push(redirectPath);
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to sign in. Please try again.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      await signIn.social({
        provider: "google",
        callbackURL: redirectPath,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Google login failed. Please try again.";
      toast.error(message);
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-slate-50/70 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Activity className="h-6 w-6" />
          </div>
          <h1 className="mt-3.5 text-2xl font-bold text-slate-900">
            Sign in to CareSync
          </h1>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
            Access your patient appointments, specialist schedule, or admin
            console.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@caresync.com"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-60 transition-colors"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            OR
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        {/* Google OAuth Button */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading || googleLoading}
          className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors"
        >
          {googleLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
          )}
          {googleLoading
            ? "Redirecting to Google..."
            : "Continue with Google (BetterAuth)"}
        </button>

        {/* Quick Demo Credentials */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Quick Demo Credentials
          </p>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {(
              Object.keys(DEMO_ACCOUNTS) as Array<keyof typeof DEMO_ACCOUNTS>
            ).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => fillDemoCredentials(key)}
                className="rounded-lg border border-slate-200 bg-white py-1.5 text-xs font-semibold text-slate-700 hover:border-teal-400 hover:text-teal-700 transition-colors"
              >
                {DEMO_ACCOUNTS[key].label}
              </button>
            ))}
          </div>
        </div>

        {/* Footer Link */}
        <p className="mt-5 text-center text-xs text-slate-600">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-teal-700 hover:underline"
          >
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}