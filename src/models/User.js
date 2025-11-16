// src/models/User.js
import mongoose from "mongoose";
const Schema = mongoose.Schema;

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["Admin", "Manager", "Franchise", "ChannelPartner"],
      required: true,
    },
    franchiseId: { type: Schema.Types.ObjectId, ref: "Franchise" }, // for Franchise users
    channelPartnerId: { type: Schema.Types.ObjectId, ref: "ChannelPartner" }, // for ChannelPartner users
    isActive: { type: Boolean, default: true },
    // createdAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true, // ✅ automatically adds createdAt & updatedAt
  }
);

export default mongoose.model("User", userSchema);
