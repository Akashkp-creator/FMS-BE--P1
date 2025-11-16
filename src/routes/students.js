// src/routes/students.js
import express from "express";
// import {
//   getStudents,
//   updateStudentProgress,
//   recordPayment,
// } from "../controllers/studentController.js";
import verifyToken from "../middleware/authJwt.js";
import { requireRole } from "../middleware/requireRole.js";
// import { updateLead } from "../controllers/LeadToStudent.js";
import { updateLeadAndConvert } from "../controllers/LeadToStudentFranchise.js";
import { convertLeadByChannelPartner } from "../controllers/LeadToStudentChannelPartner.js";

const router = express.Router();

router.use(verifyToken);

// router.get("/", requireRole(["Admin", "Manager", "Franchise"]), getStudents);

router.put(
  "/:id/convert",
  requireRole(["Admin", "Manager", "Franchise"]),
  updateLeadAndConvert
);

// PUT /api/leads/:id/convert-by-channel
router.put(
  "/:id/convert-by-channel",
  requireRole(["ChannelPartner"]),
  convertLeadByChannelPartner
);
// router.put(
//   "/:studentId/progress",
//   requireRole(["Admin", "Manager", "Franchise"]),
//   updateStudentProgress
// );

// router.post(
//   "/:studentId/payments",
//   requireRole(["Admin", "Manager", "Franchise"]),
//   recordPayment
// );

export default router;
