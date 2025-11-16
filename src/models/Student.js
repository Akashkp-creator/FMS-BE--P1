// src/models/Student.js
import mongoose from "mongoose";
const Schema = mongoose.Schema;

const studentSchema = new Schema(
  {
    name: { type: String, required: true },
    contact: { phone: String, email: String },
    course: String,
    qualification: {
      type: String,
      maxlength: 8, // Maximum length of 8 characters
    },
    enrollmentDate: Date,
    franchiseId: { type: Schema.Types.ObjectId, ref: "Franchise" },
    channelPartnerId: { type: Schema.Types.ObjectId, ref: "ChannelPartner" },
    leadId: { type: Schema.Types.ObjectId, ref: "Lead", required: true },

    feeStructure: {
      totalFee: { type: Number, default: 0 },
      installments: [
        {
          amount: Number,
          dueDate: Date,
          paid: { type: Boolean, default: false },
          paidAt: Date,
        },
      ],
    },
  },
  {
    timestamps: true, // ✅ automatically adds createdAt & updatedAt
  }
);
export default mongoose.model("Student", studentSchema);
