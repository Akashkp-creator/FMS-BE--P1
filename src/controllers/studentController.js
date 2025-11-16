// src/controllers/studentController.js
import Student from "../models/Student.js";
import Lead from "../models/Lead.js";

export const getStudents = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "Franchise") {
      filter.franchiseId = req.user.franchiseId;
    }
    // Admin and Manager can see all students

    const students = await Student.find(filter)
      .populate("franchiseId")
      .populate("leadId")
      .sort({ enrollmentDate: -1 });

    res.json(students);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching students", error: error.message });
  }
};

export const updateStudentProgress = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { trainingProgress } = req.body;

    const student = await Student.findByIdAndUpdate(
      studentId,
      { trainingProgress },
      { new: true }
    );

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(student);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating progress", error: error.message });
  }
};

export const recordPayment = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { installmentIndex, amount, paymentMethod } = req.body;

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Update installment payment status
    if (student.feeStructure.installments[installmentIndex]) {
      student.feeStructure.installments[installmentIndex].paid = true;
      student.feeStructure.installments[installmentIndex].paidAt = new Date();
      await student.save();
    }

    res.json({ message: "Payment recorded successfully", student });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error recording payment", error: error.message });
  }
};
