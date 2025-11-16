// src/routes/auth.js
import express from "express";
import { login, logout, getProfile } from "../controllers/authController.js";
import verifyToken from "../middleware/authJwt.js";

const router = express.Router();

router.post("/login", login);
router.post("/logout", logout);
router.get("/profile", verifyToken, getProfile);

export default router;
