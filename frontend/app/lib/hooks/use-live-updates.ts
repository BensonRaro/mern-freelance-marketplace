// useLiveUpdates — SSE stream pushes → TanStack Query invalidation (polling stays as fallback)
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { API_BASE } from "@/lib/api";

// Server event → stale query keys (prefix-matched, so ["job"] covers ["job", id])
const MAP: Record<string, string[][]> = {
  "milestone.funded": [["job-milestones"], ["client-jobs"], ["job"]],
  "job.funded": [["client-jobs"], ["job"], ["jobs"]],
  "proposal.submitted": [["client-proposals"], ["job"]],
  "proposal.accepted": [["my-proposals"], ["job"]],
  "contract.created": [["my-contracts"], ["client-proposals"], ["my-proposals"], ["job"], ["client-jobs"]],
  "client.verified": [["client-payment-status"], ["session"]],
  "freelancer.verified": [["stripe-status"], ["session"]],
};

export function useLiveUpdates() {
  const qc = useQueryClient();
  useEffect(() => {
    const src = new EventSource(`${API_BASE}/api/events/stream`, { withCredentials: true });
    const offs = Object.entries(MAP).map(([type, keys]) => {
      const fn = () => keys.forEach((k) => qc.invalidateQueries({ queryKey: k }));
      src.addEventListener(type, fn);
      return () => src.removeEventListener(type, fn);
    });
    // Native auto-reconnect on drop; no handler needed
    return () => {
      offs.forEach((off) => off());
      src.close();
    };
  }, [qc]);
}
