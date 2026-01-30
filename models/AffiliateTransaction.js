// models/AffiliateTransaction.js
const AffiliateTransactionSchema = new mongoose.Schema(
  {
    affiliate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AffiliateUser",
      required: true,
    },

    referralCode: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ReferralCode",
      required: true,
    },

    usedByUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    type: {
      type: String,
      enum: ["REFERRAL_REWARD"],
      default: "REFERRAL_REWARD",
    },
  },
  { timestamps: true }
);
