// Contract service — accept creates contract, rejects rest, moves milestones, closes job
import { prisma } from "../lib/prisma.js";
import { apiError, logActivity } from "../lib/stripe-verify.js";
import { emitToUser } from "../lib/events.js";

const PARTY_SELECT = { id: true, name: true, image: true } as const;
const MILESTONE_SELECT = { id: true, title: true, description: true, amount: true, status: true, createdAt: true } as const;

// Owner accepts a pending bid — sequential writes, unique guards make retry safe
export async function acceptProposalService(userId: string, role: string, proposalId: string) {
  const proposal = await prisma.proposal.findUnique({ where: { id: proposalId }, include: { job: { select: { id: true, clientId: true, isOpen: true, contract: { select: { id: true } } } } } });
  if (!proposal?.job) throw apiError("Proposal not found", 404, "NOT_FOUND");
  if (proposal.job.clientId !== userId && role !== "admin") throw apiError("Only the owner can accept", 403, "FORBIDDEN");
  if (proposal.status !== "pending") throw apiError("Only pending proposals can be accepted", 400, "PROPOSAL_LOCKED");
  if (proposal.job.contract) throw apiError("Job already contracted", 400, "JOB_CONTRACTED");

  try {
    const contract = await prisma.contract.create({
      data: { jobId: proposal.jobId, proposalId: proposal.id, clientId: proposal.job.clientId, freelancerId: proposal.freelancerId },
      include: { job: { select: { id: true, title: true } }, milestones: { select: MILESTONE_SELECT } },
    });
    await prisma.proposal.update({ where: { id: proposalId }, data: { status: "accepted" } });
    await prisma.proposal.updateMany({ where: { jobId: proposal.jobId, status: "pending", id: { not: proposalId } }, data: { status: "rejected" } });
    // Upfront milestones move with the work — escrow they hold moves too
    await prisma.milestone.updateMany({ where: { jobId: proposal.jobId, contractId: null }, data: { jobId: null, contractId: contract.id } });
    if (proposal.job.isOpen) await prisma.jobPosting.update({ where: { id: proposal.jobId }, data: { isOpen: false } });
    await logActivity(userId, "proposal.accepted", "Proposal", proposalId, { contractId: contract.id });
    await logActivity(userId, "contract.created", "Contract", contract.id, { jobId: proposal.jobId, freelancerId: proposal.freelancerId });
    emitToUser(proposal.freelancerId, "proposal.accepted", { proposalId, contractId: contract.id, jobId: proposal.jobId });
    emitToUser(proposal.freelancerId, "contract.created", { contractId: contract.id, jobId: proposal.jobId });
    emitToUser(proposal.job.clientId, "contract.created", { contractId: contract.id, jobId: proposal.jobId });
    return contract;
  } catch (err) {
    if ((err as { code?: string }).code === "P2002") throw apiError("Job already contracted", 400, "JOB_CONTRACTED");
    throw err;
  }
}

// Role-aware inbox — clients see hired work, freelancers see their gigs
export async function listMyContractsService(userId: string, role: string) {
  const where = role === "freelancer" ? { freelancerId: userId } : role === "client" ? { clientId: userId } : { OR: [{ clientId: userId }, { freelancerId: userId }] };
  return prisma.contract.findMany({
    where: where as never,
    include: {
      job: { select: { id: true, title: true } },
      client: { select: PARTY_SELECT },
      freelancer: { select: PARTY_SELECT },
      milestones: { select: MILESTONE_SELECT, orderBy: { createdAt: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });
}
