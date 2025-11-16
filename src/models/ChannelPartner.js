// src/models/ChannelPartner.js
import mongoose from "mongoose";
const Schema = mongoose.Schema;

const channelPartnerSchema = new Schema(
  {
    name: { type: String, required: true },
    contact: {
      phone: String,
    },
    address: String,
    commissionPercent: { type: Number, default: 0 }, // set by Manager during onboarding
    managerId: { type: Schema.Types.ObjectId, ref: "User" },
    isActive: { type: Boolean, default: true },
    // createdAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true, // ✅ automatically adds createdAt & updatedAt
  }
);

export default mongoose.model("ChannelPartner", channelPartnerSchema);
