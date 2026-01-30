// models/Referral.js
import mongoose from "mongoose";

const ReferralCodeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
    },

    affiliate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AffiliateUser",
      required: true,
    },

    type: {
      type: String,
      enum: ["PRE_CONSULTATION", "PRODUCTIVITY","THOUGHTLY"],
      required: true,
    },

    allowedWebsites: {
      type: [String],
      enum: ["thewholepoint", "getsetgo"],
      required: true,
    },

    discountAmount: {
      type: Number,
      required: true,
    },

    rewardAmount: {
      type: Number,
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);


module.exports =  mongoose.model("ReferralCode", ReferralCodeSchema);



// const referralSchema = new mongoose.Schema({
//   referalCode: {type: String, required: true, unique: true},
//   usedCount: {type: Number, default : 0},
//   referrer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
//   referredUser: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
//   status: { type: String, enum: ["pending", "completed"], default: "pending" },
//   rewardGiven: { type: Boolean, default: false },
// }, { timestamps: true });