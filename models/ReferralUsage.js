const ReferralUsageSchema = new mongoose.Schema(
  {
    referralCode: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ReferralCode",
      required: true,
    },

    usedByUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // MAIN website user
      required: true,
    },

    usedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// 🔐 Enforce "one use per user per code"
ReferralUsageSchema.index(
  { referralCode: 1, usedByUser: 1 },
  { unique: true }
);

module.exports = mongoose.model("ReferralUsage", ReferralUsageSchema)
