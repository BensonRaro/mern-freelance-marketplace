// Freelancer Dashboard — overview stats + recommended jobs + get-hired checklist (light-only)
import { Link } from "react-router";
import { Briefcase, FileText, Handshake, Wallet, ArrowUpRight, ShieldCheck, ShieldAlert, UserCheck } from "lucide-react";
import { useSession } from "@/lib/hooks/use-session";
import { useOnboardingStatus } from "@/lib/hooks/use-onboarding";
import { useIsVerified } from "@/lib/hooks/use-verification";
import { VerifiedInline } from "@/components/globals/feedback/verified-badge";
import { useJobs } from "@/lib/hooks/use-jobs";
import { useMyProposals } from "@/lib/hooks/use-proposals";
import type { Route } from "./+types/dashboard";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Freelancer Dashboard — TalentHive" }];
}

export default function FreelancerDashboard() {
  const { data: session } = useSession();
  const { data: status } = useOnboardingStatus();
  const { verified, payLabel } = useIsVerified();
  const { data: jobsData, isLoading: jobsLoading } = useJobs({ limit: 3 });
  const { data: proposalsData } = useMyProposals();
  const proposalCount = proposalsData?.data.length;
  const name = session?.user.name?.split(" ")[0] ?? "there";
  const onboarded = status?.onboardingCompleted ?? false;
  const openTotal = jobsData?.pagination.total ?? "—";
  const topJobs = jobsData?.data.slice(0, 3) ?? [];

  const stats = [
    { label: "Open Jobs", value: String(openTotal), sub: "across all categories", icon: Briefcase, accent: "bg-primary-soft text-primary" },
    { label: "My Proposals", value: proposalCount === undefined ? "—" : String(proposalCount), sub: proposalCount ? "bids under review" : "submit your first bid", icon: FileText, accent: "bg-amber-50 text-accent" },
    { label: "Active Contracts", value: "0", sub: "accept an offer to start", icon: Handshake, accent: "bg-emerald-50 text-emerald-600" },
    { label: "Escrow Earned", value: "$0", sub: "verify payouts to receive", icon: Wallet, accent: "bg-zinc-50 text-zinc-700" },
  ];

  return (
    <div className="space-y-6">
      {verified === false ? (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-5 w-5 text-amber-600" />
            <div>
              <p className="text-sm font-medium text-amber-900">Verify to receive payouts</p>
              <p className="text-xs text-amber-700">Stripe Connect required for escrow releases.</p>
            </div>
          </div>
          <Link to="/verify-stripe" className="cursor-pointer rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">
            Verify
          </Link>
        </div>
      ) : verified ? (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <ShieldCheck className="h-4 w-4" /> Verified with Stripe — {payLabel}
        </div>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            Welcome back, {name} 👋 <VerifiedInline verified={verified} />
          </h1>
          <p className="mt-1 text-sm text-zinc-500">Here’s the work waiting for your skills today.</p>
        </div>
        <Link to="/dashboard/freelancer/jobs" className="cursor-pointer rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">
          Find Work
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <span className={`grid h-9 w-9 place-items-center rounded-xl ${s.accent}`}>
                <s.icon className="h-4 w-4" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-zinc-300" />
            </div>
            <div className="mt-4 text-2xl font-semibold tracking-tight">{s.value}</div>
            <div className="text-sm font-medium text-zinc-900">{s.label}</div>
            <div className="text-xs text-zinc-500">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recommended jobs</h2>
            <Link to="/dashboard/freelancer/jobs" className="text-sm font-medium text-primary hover:underline">
              Browse all
            </Link>
          </div>
          {jobsLoading ? (
            <div className="mt-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-zinc-50" />
              ))}
            </div>
          ) : topJobs.length ? (
            <ul className="mt-4 divide-y divide-zinc-100">
              {topJobs.map((j) => (
                <li key={j.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{j.title}</p>
                    <p className="text-xs text-zinc-500">${(j.budget / 100).toLocaleString()} • {j.budgetType} • {j._count?.proposals ?? 0} proposals</p>
                  </div>
                  <Link to="/dashboard/freelancer/jobs" className="shrink-0 rounded-xl border border-zinc-100 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50">
                    View
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 grid place-items-center rounded-xl border border-dashed bg-zinc-50 px-6 py-12 text-center">
              <Briefcase className="h-8 w-8 text-zinc-300" />
              <p className="mt-3 text-sm font-medium text-zinc-900">No open jobs right now</p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-zinc-500">Check back soon — new client postings with funded escrow appear here.</p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm">
          <h2 className="font-semibold">Get hired checklist</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <ChecklistRow done={onboarded} icon={UserCheck} title="Complete your profile" to="/onboarding" />
            <ChecklistRow done={verified} icon={ShieldCheck} title="Verify payouts with Stripe" to="/verify-stripe" />
            <ChecklistRow done={false} icon={FileText} title="Submit your first proposal" to="/dashboard/freelancer/jobs" />
          </ul>
        </div>
      </div>
    </div>
  );
}

function ChecklistRow({ done, icon: Icon, title, to }: { done?: boolean; icon: typeof FileText; title: string; to: string }) {
  return (
    <li>
      <Link to={to} className="flex items-center gap-3 rounded-xl border border-zinc-100 px-3 py-2.5 hover:bg-zinc-50">
        <span className={`grid h-8 w-8 place-items-center rounded-lg ${done ? "bg-emerald-50 text-emerald-600" : "bg-zinc-50 text-zinc-400"}`}>
          <Icon className="h-4 w-4" />
        </span>
        <span className="flex-1 font-medium text-zinc-800">{title}</span>
        <span className={`text-xs font-medium ${done ? "text-emerald-600" : "text-zinc-400"}`}>{done ? "Done" : "Todo"}</span>
      </Link>
    </li>
  );
}
