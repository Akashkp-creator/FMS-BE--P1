import Lead from "../models/Lead.js";
import Student from "../models/Student.js";
import Payment from "../models/Payment.js";
import mongoose from "mongoose";

/**
 * @desc Update lead and convert to student with payment
 * @route PUT /api/leads/:id/convert
 * @access Franchise only
 */
export const updateLeadAndConvert = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;
    const {
      course,
      qualification,
      totalFee,
      installments, // Array of { amount, dueDate }
      paymentAmount,
      paymentMethod,
    } = req.body;

    const franchiseId = req.user.franchiseId || req.user._id; // assuming logged-in franchise
    const collectedBy = req.user._id;

    // 🔹 1️⃣ Find the lead
    const lead = await Lead.findById(id);
    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    // If already converted, block re-conversion
    if (lead.convertedToStudentId) {
      return res
        .status(400)
        .json({ message: "Lead already converted to a student" });
    }

    // 🔹 2️⃣ Create Student
    const student = new Student({
      name: lead.name,
      contact: lead.contact,
      qualification: qualification || lead.qualification,
      course: course || lead.course,
      enrollmentDate: new Date(),
      franchiseId,
      channelPartnerId:
        lead.source === "Channel Partner" ? lead.sourceId : null,
      leadId: lead._id,
      feeStructure: {
        totalFee: totalFee || 0,
        installments: installments || [],
      },
    });

    await student.save({ session });

    // 🔹 3️⃣ Create Payment entry
    const payment = new Payment({
      studentId: student._id,
      franchiseId,
      amount: paymentAmount,
      feeStructure: {
        totalFee: totalFee || 0,
        installments: installments || [],
      },
      paymentDate: new Date(),
      paymentMethod: paymentMethod || "Cash",
      collectedBy,
    });

    await payment.save({ session });

    // 🔹 4️⃣ Update Lead
    lead.status = "Enrolled";
    lead.convertedToStudentId = student._id;
    lead.course = course || lead.course;
    await lead.save({ session });

    // 🔹 5️⃣ Commit transaction
    await session.commitTransaction();
    session.endSession();

    res.status(200).json({
      message: "Lead converted to student successfully",
      student,
      payment,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("❌ Lead conversion failed:", error);
    res
      .status(500)
      .json({ message: "Error converting lead", error: error.message });
  }
};

// =================
// {
//   "course": "Full Stack Development",
//   "qualification": "B.Tech",
//   "totalFee": 40000,
//   "installments": [
//     { "amount": 20000, "dueDate": "2025-12-01" },
//     { "amount": 20000, "dueDate": "2026-01-01" }
//   ],
//   "paymentAmount": 20000,
//   "paymentMethod": "UPI"
// }
