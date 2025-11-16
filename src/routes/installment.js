import express from "express";
import { getPendingInstallments } from "../controllers/installmentPagination.js";
import verifyToken from "../middleware/authJwt.js";
import { requireRole } from "../middleware/requireRole.js";

const router = express.Router();

router.use(verifyToken);

// 🎯 NEW ROUTE: GET /api/installment/pending-installments
router.get(
  "/pending-installments",
  requireRole(["Franchise"]), // Restrict access to relevant roles
  getPendingInstallments
);
export default router;
