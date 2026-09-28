// Shared DTOs mirroring backend verification responses — single source for frontend
export type Role = "client" | "freelancer" | "admin";

export type ConnectStatus = {
  id: string;
  email: string | null;
  role: string;
  stripeAccountId: string | null;
  stripeDetailsSubmitted: boolean;
  stripeChargesEnabled: boolean;
  stripePayoutsEnabled: boolean;
  stripeVerified: boolean;
  stripeVerifiedAt: string | null;
};

export type ClientPaymentStatus = {
  id: string;
  email: string | null;
  role: string;
  stripeCustomerId: string | null;
  stripeCardBrand: string | null;
  stripeCardLast4: string | null;
  stripePaymentVerified: boolean;
  stripePaymentVerifiedAt: string | null;
};

// Milestone escrow — amounts stored in cents (dollars in drafts)
export type MilestoneStatus = "unfunded" | "funded" | "submitted" | "approved" | "disputed" | "released";

export type Milestone = {
  id: string;
  title: string;
  description?: string | null;
  amount: number; // cents
  status: MilestoneStatus;
  createdAt: string;
};

export type MilestoneDraft = { title: string; description?: string; amount: number }; // dollars

export type EscrowQuote = { amount: number; feePercent: number; fee: number; freelancerReceives: number }; // cents
