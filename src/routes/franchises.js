import express from "express";
import { getAllFranchises } from "../controllers/homePageMap.js";
const router = express.Router();

router.get("/locations", getAllFranchises);

export default router;
