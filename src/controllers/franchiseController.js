// src/routes/franchises.js
import express from "express";
import verifyToken from "../middleware/authJwt.js";
import { requireRole } from "../middleware/requireRole.js";

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Only Admin and Manager can manage franchises
router.post("/", requireRole("Admin", "Manager"), async (req, res) => {
  // Create franchise logic
});

router.get(
  "/",
  requireRole("Admin", "Manager", "Franchise"),
  async (req, res) => {
    // Get franchises with role-based filtering
    if (req.user.role === "Franchise") {
      // Return only user's franchise
      const franchise = await Franchise.findById(req.user.franchiseId);
      return res.json([franchise]);
    }
    // Admin/Manager get all franchises
    const franchises = await Franchise.find();
    res.json(franchises);
  }
);

// Only Admin can delete franchises
router.delete("/:id", requireRole("Admin"), async (req, res) => {
  // Delete franchise logic
});

export default router;
