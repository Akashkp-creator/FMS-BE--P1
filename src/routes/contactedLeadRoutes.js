import express from "express";
import {
  addContactedLead,
  getContactUpdates,
} from "../controllers/contactedLeadController.js";
// import { addContactedLead } from "../controllers/contactedLeadController.js";
// import { protect } from "../middleware/authMiddleware.js"; // ✅ ensures req.user = user
import verifyToken from "../middleware/authJwt.js";
import { requireRole } from "../middleware/requireRole.js";

const router = express.Router();

router.use(verifyToken);

// POST /api/contacted-leads/:leadId
router.post("/:leadId", requireRole(["Franchise"]), addContactedLead);
router.get(
  "/:id/contact-updates",
  requireRole(["Franchise"]),
  getContactUpdates
);

export default router;
