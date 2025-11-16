// src/models/Lead.js
import mongoose from "mongoose";
const Schema = mongoose.Schema;

const leadSchema = new Schema(
  {
    name: { type: String, required: true },
    contact: {
      phone: String,
      email: String,
    },
    qualification: {
      type: String,
      maxlength: 8, // Maximum length of 8 characters
    },
    source: {
      type: String,
      enum: ["Channel Partner", "Franchise Enquiry", "Direct", "Other"], // ✅ Added "Other"
      required: true,
    },
    otherSource: {
      type: String,
      maxlength: 50, // ✅ Limit to 50 characters
      validate: {
        validator: function (value) {
          // Only allow this field if source is "Other"
          return this.source === "Other" ? !!value : true;
        },
        message: "otherSource is required when source is 'Other'.",
      },
    },
    sourceId: { type: Schema.Types.ObjectId, refPath: "sourceRefModel" }, // stores Franchise or ChannelPartner id
    sourceRefModel: {
      type: String,
      enum: ["ChannelPartner", "Franchise", "User"],
    },
    course: String,
    notes: String,
    status: {
      type: String,
      enum: ["New", "Contacted", "Interested", "Enrolled", "Not Interested"],
      default: "New",
    },
    // 💰 Optional: payment made to digital marketing team for this lead
    digitalMarketingPayment: {
      amount: { type: Number, default: 0 },
      paidTo: { type: String, maxlength: 20 }, // e.g., "Instagram Ads", "YouTube Campaign"
      date: { type: Date },
    },
    convertedToStudentId: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      default: null,
    },
  },
  {
    timestamps: true, // ✅ automatically adds createdAt & updatedAt
  }
);
leadSchema.index({ "contact.phone": 1, "contact.email": 1 });
export default mongoose.model("Lead", leadSchema);
