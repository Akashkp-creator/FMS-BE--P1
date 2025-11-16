import express from "express";
import { createUser } from "../controllers/userController.js";
import verifyToken from "../middleware/authJwt.js";
import { requireRole } from "../middleware/requireRole.js";
// import { authenticate, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ Only Admin and Manager can create new users
router.post("/", verifyToken, requireRole("Admin", "Manager"), createUser);

export default router;
