// Client Dashboard — overview stats + recent jobs (light-only)
import { Link } from "react-router";
import { Briefcase, FileText, Handshake, Wallet, ArrowUpRight, ShieldCheck, ShieldAlert } from "lucide-react";
import { useSession } from "@/lib/hooks/use-session";
import { useIsVerified } from "@/lib/hooks/use-verification";
import { VerifiedInline } from "@/components/globals/feedback/verified-badge";
import { CreateJobDialog } from "./jobs/components/create-job-dialog";
import type { Route } from "./+types/dashboard";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Client Dashboard — TalentHive" }];
}

export default function ClientDashboard() {
  const { data: session } = useSession();
  const { verified, payLabel } = useIsVerified();
  const name = session?.user.name?.split(" ")[0] ?? "there";

  const stats = [
    { label: "Active Jobs", value: "3", sub: "2 open • 1 in review", icon: Briefcase, accent: "bg-primary-soft text-primary" },
    { label: "Proposals", value: "12", sub: "5 new this week", icon: FileText, accent: "bg-amber-50 text-accent" },
    { label: "Contracts", value: "2", sub: "$4,200 in escrow", icon: Handshake, accent: "bg-emerald-50 text-emerald-600" },
    { label: "Total Spent", value: "$18.4k", sub: "+12% vs last month", icon: Wallet, accent: "bg-zinc-50 text-zinc-700" },
  ];

  return (
    <div className="space-y-6">
      {verified === false ? (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-5 w-5 text-amber-600" />
            <div>
              <p className="text-sm font-medium text-amber-900">{session?.user.role === "freelancer" ? "Verify to receive payouts" : "Verify to make payments"}</p>
              <p className="text-xs text-amber-700">{session?.user.role === "freelancer" ? "Stripe Connect required for escrow releases." : "Save a card with Stripe to fund milestones."}</p>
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
          <p className="mt-1 text-sm text-zinc-500">Here’s what’s happening with your hiring today.</p>
        </div>
        <CreateJobDialog triggerLabel="Post a job" />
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
            <h2 className="font-semibold">Recent Jobs</h2>
            <Link to="/dashboard/client/jobs" className="text-sm font-medium text-primary hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-6 grid place-items-center rounded-xl border border-dashed bg-zinc-50 px-6 py-12 text-center">
            <Briefcase className="h-8 w-8 text-zinc-300" />
            <p className="mt-3 text-sm font-medium text-zinc-900">No jobs yet</p>
            <p className="mt-1 max-w-sm text-xs leading-5 text-zinc-500">Post your first job and get proposals from vetted freelancers within hours. Escrow protects every milestone.</p>
            <div className="mt-4">
              <CreateJobDialog triggerLabel="Create Job" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm">
          <h2 className="font-semibold">Tips</h2>
          <ul className="mt-4 space-y-3 text-sm leading-5 text-zinc-600">
            <li className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /> Be specific about deliverables — proposals are 3× better.
            </li>
            <li className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> Fund milestones via Stripe — release only on approval.
            </li>
            <li className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" /> 4.9★ freelancers typically respond within 2 hours.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
