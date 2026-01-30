// models/AffiliateWallet.js
const AffiliateWalletSchema = new mongoose.Schema(
  {
    affiliate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AffiliateUser",
      unique: true,
      required: true,
    },

    balance: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);
