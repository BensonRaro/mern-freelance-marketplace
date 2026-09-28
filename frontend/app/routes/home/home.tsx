import { Link } from "react-router";
import type { Route } from "./+types/home";
import { Welcome } from "@/routes/home/components/welcome";
import { useSession } from "@/lib/hooks/use-session";
import { useSignout } from "@/lib/hooks/use-signout";
import { useOnboardingRedirect } from "@/lib/hooks/use-onboarding-redirect";
import { VerifiedBadge, VerifiedInline } from "@/components/globals/feedback/verified-badge";

export function meta({}: Route.MetaArgs) {
  return [{ title: "TalentHive — Freelance Marketplace" }, { name: "description", content: "Hire or get hired with escrow protection" }];
}

export default function Home() {
  const { data: session, isLoading } = useSession();
  const out = useSignout();
  useOnboardingRedirect();
  // Role-aware verified check (client: card, freelancer: Connect) for the checkmark
  const u = session?.user as unknown as { role?: string; stripeVerified?: boolean; stripePaymentVerified?: boolean } | undefined;
  const verified = u?.role === "client" ? !!u.stripePaymentVerified : u?.role === "freelancer" ? !!u.stripeVerified : false;

  return (
    <div className="min-h-screen bg-[#f6f7f8]">
      {/* Top bar — shows logged-in user */}
      <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-white">
              <span className="grid grid-cols-2 gap-0.5">
                <span className="h-1.5 w-1.5 rounded-[1px] bg-white" />
                <span className="h-1.5 w-1.5 rounded-[1px] bg-white/70" />
                <span className="h-1.5 w-1.5 rounded-[1px] bg-white/70" />
                <span className="h-1.5 w-1.5 rounded-[1px] bg-white" />
              </span>
            </span>
            <span className="text-sm font-semibold tracking-tight">TalentHive</span>
          </Link>

          <div className="flex items-center gap-3">
            {isLoading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900" />
            ) : session?.user ? (
              <>
                <div className="hidden text-right sm:block">
                  <div className="flex items-center justify-end gap-1 text-sm font-medium leading-none">{session.user.name ?? session.user.email} {verified ? <VerifiedBadge size={12} /> : null}</div>
                  <div className="text-xs capitalize text-zinc-500">{session.user.role} {verified ? "• Verified" : ""} • {session.user.email}</div>
                </div>
                {session.user.image ? (
                  <img src={session.user.image} alt={session.user.name ?? "avatar"} className="h-8 w-8 rounded-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-xs font-semibold text-white">
                    {(session.user.name ?? session.user.email ?? "U").slice(0, 2).toUpperCase()}
                  </span>
                )}
                <button onClick={() => out.mutate()} disabled={out.isPending} className="rounded-full border px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 disabled:opacity-60">
                  {out.isPending ? "..." : "Sign out"}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
                  Sign in
                </Link>
                <Link to="/signup" className="cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover">
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {session?.user ? (
        <div className="mx-auto max-w-5xl px-4 py-6">
          <div className="flex items-center gap-4 rounded-2xl border bg-white p-6 shadow-sm">
            {session.user.image ? (
              <img src={session.user.image} alt={session.user.name ?? "avatar"} className="h-12 w-12 rounded-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-sm font-semibold text-white">
                {(session.user.name ?? session.user.email ?? "U").slice(0, 2).toUpperCase()}
              </span>
            )}
            <div className="flex-1">
              <h1 className="flex items-center gap-2 text-lg font-semibold">Welcome back, {session.user.name ?? "there"}! <VerifiedInline verified={verified} /></h1>
              <p className="mt-1 text-sm text-zinc-500">You&apos;re signed in as <span className="font-medium capitalize text-zinc-900">{session.user.role}</span> — {session.user.email}</p>
            </div>
            <div className="hidden gap-2 sm:flex">
              <Link to="/jobs" className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white">Browse jobs</Link>
              <Link to={session.user.role === "client" ? "/dashboard/client" : session.user.role === "freelancer" ? "/dashboard/freelancer" : "/dashboard/client"} className="cursor-pointer rounded-xl border px-4 py-2 text-sm font-medium">
                Go to dashboard
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      <Welcome />
    </div>
  );
}
