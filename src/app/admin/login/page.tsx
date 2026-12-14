import { Suspense } from "react";
import { connection } from "next/server";
import { adminLoginAction } from "@/app/actions";
import { DEFAULT_ADMIN_PASSWORD } from "@/lib/admin-auth";

function LoginForm({
  nextPath,
  hasError,
}: {
  nextPath: string;
  hasError: boolean;
}) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            Admin Access
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950">
            Sign in to manage listings
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Only the site owner can upload or edit car details. Public visitors
            can browse listings and contact you on WhatsApp.
          </p>
        </div>

        <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
          <p className="font-semibold text-slate-900">Default password</p>
          <p className="mt-1">
            Use <code className="rounded bg-white px-1.5 py-0.5 font-mono text-slate-950">{DEFAULT_ADMIN_PASSWORD}</code> to sign in (you can change it after logging in).
          </p>
        </div>

        {hasError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            Incorrect password. Please try again.
          </div>
        )}

        <form action={adminLoginAction} className="space-y-4">
          <input type="hidden" name="next" value={nextPath} />
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Admin password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoFocus
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              placeholder="Enter admin password"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Sign in
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          After signing in you can add cars and change your password from the dashboard.
        </p>
      </div>
    </div>
  );
}

async function AdminLoginContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  await connection();
  const sp = await searchParams;
  const hasError = sp.error === "1";
  const nextPath = sp.next && sp.next.startsWith("/") ? sp.next : "/dashboard";
  return <LoginForm nextPath={nextPath} hasError={hasError} />;
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-4 py-12">
          <div className="h-72 w-full max-w-md animate-pulse rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <AdminLoginContent searchParams={searchParams} />
    </Suspense>
  );
}
