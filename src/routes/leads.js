// src/routes/leads.js
import express from "express";
import {
  createLead,
  getLeads,
  updateLeadStatus,
  convertLeadToStudent,
  getLeadById,
  closeLeadStatus,
} from "../controllers/leadController.js";
import verifyToken from "../middleware/authJwt.js";
import { requireRole } from "../middleware/requireRole.js";

const router = express.Router();

router.use(verifyToken);

router.post(
  "/create-lead",
  requireRole(["Admin", "Manager", "Franchise", "ChannelPartner"]),
  createLead
);

router.get(
  "/",
  requireRole(["Admin", "Manager", "Franchise", "ChannelPartner"]),
  getLeads
);
router.get(
  "/:id",
  requireRole(["Admin", "Manager", "Franchise", "ChannelPartner"]),
  getLeadById
);

// Example in your Express router file (e.g., leadRoutes.js)
router.put("/:id/status", closeLeadStatus);
// router.put(
//   "/:leadId/status",
//   requireRole(["Admin", "Manager", "Franchise"]),
//   updateLeadStatus
// );

// router.post(
//   "/:leadId/convert",
//   requireRole(["Admin", "Manager", "Franchise"]),
//   convertLeadToStudent
// );

export default router;
