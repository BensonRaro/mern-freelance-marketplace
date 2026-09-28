// Freelancer Messages — placeholder
import { MessageSquare } from "lucide-react";
import type { Route } from "./+types/messages";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Messages — TalentHive" }];
}

export default function FreelancerMessages() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Messages</h1>
      <div className="grid place-items-center rounded-2xl border border-zinc-100 bg-white px-6 py-16 text-center shadow-sm">
        <MessageSquare className="h-8 w-8 text-zinc-300" />
        <p className="mt-3 text-sm font-medium">No messages</p>
        <p className="text-xs text-zinc-500">Your conversation threads with clients will appear here.</p>
      </div>
    </div>
  );
}
