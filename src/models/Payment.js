// src/models/Payment.js
import mongoose from "mongoose";
const Schema = mongoose.Schema;

const paymentSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    franchiseId: {
      type: Schema.Types.ObjectId,
      ref: "Franchise",
      default: null, // Only if the lead came via a Franchise
      // required: true,
    },
    amount: { type: Number, required: true },
    feeStructure: {
      totalFee: Number,
      installments: [
        {
          amount: Number,
          dueDate: Date,
          paid: { type: Boolean, default: false },
          paidAt: Date,
        },
      ],
    },
    paymentDate: { type: Date, default: Date.now },
    paymentMethod: {
      type: String,
      enum: ["Cash", "Card", "UPI", "Bank Transfer"],
      default: "Cash",
    },
    collectedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Payment", paymentSchema);
