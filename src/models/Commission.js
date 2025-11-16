// // src/models/Commission.js
// import mongoose from "mongoose";
// const Schema = mongoose.Schema;

// const commissionSchema = new Schema(
//   {
//     channelPartnerId: {
//       type: Schema.Types.ObjectId,
//       ref: "ChannelPartner",
//       required: true,
//     },
//     leadId: { type: Schema.Types.ObjectId, ref: "Lead", required: true },
//     studentId: { type: Schema.Types.ObjectId, ref: "Student" },
//     amount: Number,
//     percent: Number,
//     paid: { type: Boolean, default: false },
//     // createdAt: { type: Date, default: Date.now }
//   },
//   {
//     timestamps: true, // ✅ automatically adds createdAt & updatedAt
//   }
// );
// export default mongoose.model("Commission", commissionSchema);
// src/models/Commission.js
import mongoose from "mongoose";
const Schema = mongoose.Schema;

const commissionSchema = new Schema(
  {
    channelPartnerId: {
      type: Schema.Types.ObjectId,
      ref: "ChannelPartner",
      required: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    commissionRate: {
      type: Number, // percentage value, e.g., 10 for 10%
      default: 10,
    },
    status: {
      type: String,
      enum: ["Pending", "Paid"],
      default: "Pending",
    },
    paidAt: Date,
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Commission", commissionSchema);
