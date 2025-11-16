import mongoose from "mongoose";

const contactedLeadSchema = new mongoose.Schema(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
    },
    franchiseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Franchise",
      required: true,
    },
    note: {
      type: String,
      required: true,
      maxlength: [50, "Note cannot exceed 50 characters"], // ✅ length limit
      trim: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("ContactedLead", contactedLeadSchema);
