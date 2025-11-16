// src/controllers/paymentController.js
import Payment from "../models/Payment.js";
import Student from "../models/Student.js";
import ChannelPartner from "../models/ChannelPartner.js";

export const createPayment = async (req, res) => {
  try {
    const { studentId, amount, paymentMethod } = req.body;

    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ message: "Student not found" });

    // Determine Franchise and Channel Partner
    const franchiseId = student.franchiseId;
    const channelPartnerId = student.channelPartnerId;

    let commission = { percent: 0, amount: 0 };

    // 💡 If lead came via Channel Partner, calculate commission
    if (channelPartnerId) {
      const cp = await ChannelPartner.findById(channelPartnerId);
      if (cp && cp.commissionPercent > 0) {
        commission.percent = cp.commissionPercent;
        commission.amount = (amount * cp.commissionPercent) / 100;
      }
    }

    // 🧾 Create payment
    const payment = new Payment({
      studentId,
      franchiseId,
      channelPartnerId,
      amount,
      paymentMethod,
      commission,
      collectedBy: req.user?._id || null,
    });

    await payment.save();

    res.status(201).json({
      message: "Payment created successfully",
      payment,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
