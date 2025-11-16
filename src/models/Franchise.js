import mongoose from "mongoose";
const Schema = mongoose.Schema;

const franchiseSchema = new Schema(
  {
    name: { type: String, required: true },
    managerId: { type: Schema.Types.ObjectId, ref: "User" },
    address: String,
    contact: String,
    revenueSharePercent: { type: Number, default: 0 }, // set by Manager during onboarding
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: false,
      },
    },
    // createdAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true, // ✅ automatically adds createdAt & updatedAt
  }
);

// ✅ For faster geospatial queries
franchiseSchema.index({ location: "2dsphere" });

export default mongoose.model("Franchise", franchiseSchema);
