// Milestone + escrow routes — client owns job milestones; only owner funds
import { Router } from "express";
import { requireAuth, requireOnboarding } from "../middlewares/auth.js";
import { requireClientVerified } from "../middlewares/verification.js";
import { listMilestonesController, createMilestoneController, deleteMilestoneController, fundMilestoneController } from "../controllers/milestone.controller.js";

const router = Router();

// Job-scoped milestones (owner sees all; others see funded only)
router.get("/job-postings/:jobId/milestones", requireAuth, listMilestonesController);
router.post("/job-postings/:jobId/milestones", requireAuth, requireOnboarding, requireClientVerified, createMilestoneController);

// Single-milestone actions — owner only, funded escrow is immutable
router.delete("/milestones/:id", requireAuth, requireOnboarding, requireClientVerified, deleteMilestoneController);
router.post("/milestones/:id/fund", requireAuth, requireOnboarding, requireClientVerified, fundMilestoneController);

export default router;
