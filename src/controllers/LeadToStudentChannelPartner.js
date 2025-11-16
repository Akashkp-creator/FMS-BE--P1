import mongoose from "mongoose";
import Lead from "../models/Lead.js";
import Student from "../models/Student.js";
import Commission from "../models/Commission.js";
import ChannelPartner from "../models/ChannelPartner.js";

/**
 * @desc Convert a lead to a student by Channel Partner
 * @route PUT /api/leads/:id/convert-by-channel
 * @access Channel Partner only
 */
export const convertLeadByChannelPartner = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;
    const {
      course,
      qualification,
      totalFee,
      installments, // optional array of { amount, dueDate }
    } = req.body;

    const channelPartnerId = req.user.channelPartnerId || req.user._id;

    // 🔹 1️⃣ Validate lead
    const lead = await Lead.findById(id);
    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    // Check if already converted
    if (lead.convertedToStudentId) {
      return res
        .status(400)
        .json({ message: "Lead already converted to student" });
    }
    console.log(lead);

    console.log("🧩 lead.sourceId:", lead.sourceId?.toString());
    console.log(
      "🧩 user.channelPartnerId:",
      req.user.channelPartnerId?.toString()
    );

    if (lead.source !== "Channel Partner") {
      return res.status(403).json({
        message: "This lead source is not 'Channel Partner'",
      });
    }

    const userChannelPartnerId =
      req.user.channelPartnerId?._id || req.user.channelPartnerId;

    if (
      lead.source !== "Channel Partner" ||
      lead.sourceId.toString() !== userChannelPartnerId.toString()
    ) {
      return res.status(403).json({
        message: "This lead does not belong to the logged-in Channel Partner",
      });
    }

    // 🔹 2️⃣ Get channel partner commission rate
    const channelPartner = await ChannelPartner.findById(channelPartnerId);
    if (!channelPartner) {
      return res.status(404).json({ message: "Channel Partner not found" });
    }
    console.log(channelPartner);
    const commissionRate = channelPartner.commissionPercent || 0;

    // 🔹 3️⃣ Create student record
    const student = new Student({
      name: lead.name,
      contact: lead.contact,
      qualification: qualification || lead.qualification,
      course: course || lead.course,
      enrollmentDate: new Date(),
      channelPartnerId,
      leadId: lead._id,
      feeStructure: {
        totalFee: totalFee || 0,
        installments: installments || [],
      },
    });

    await student.save({ session });

    // 🔹 4️⃣ Create commission record
    const commissionAmount = ((totalFee || 0) * commissionRate) / 100;

    const commission = new Commission({
      channelPartnerId,
      studentId: student._id,
      amount: commissionAmount,
      commissionRate,
      status: "Pending",
    });

    await commission.save({ session });

    // 🔹 5️⃣ Update lead record
    lead.status = "Enrolled";
    lead.convertedToStudentId = student._id;
    await lead.save({ session });

    // 🔹 6️⃣ Commit transaction
    await session.commitTransaction();
    session.endSession();

    res.status(200).json({
      message: "Lead converted to student successfully and commission created",
      student,
      commission,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("❌ Channel Partner Lead Conversion Error:", error);
    res.status(500).json({
      message: "Error converting lead by Channel Partner",
      error: error.message,
    });
  }
};
// ===============
// {
//   "course": "Python Full Stack",
//   "qualification": "BCA",
//   "totalFee": 50000,
//   "installments": [
//     { "amount": 25000, "dueDate": "2025-12-01" },
//     { "amount": 25000, "dueDate": "2026-01-01" }
//   ]
// }
