// controllers/referral.controller.js

const ReferralCode = require("../models/ReferralCode.js")

const ReferralUsage = require("../models/ReferralUsage.js")

const AffiliateWallet = require("../models/AffiliateWallet.model.js");

const AffiliateTransaction = require("../models/AffiliateTransaction.model.js");


async function validateReferralCode(req, res) {
  const { userId, referralCode, website } = req.body;

  // 1. Find referral code
  const codeDoc = await ReferralCode.findOne({
    code: referralCode,
    isActive: true,
    allowedWebsites: website,
  });

  if (!codeDoc) {
    return res.status(400).json({
      valid: false,
      message: "Invalid or inactive referral code",
    });
  }

  // 2. Check if user already used this code
  const alreadyUsed = await ReferralUsage.findOne({
    referralCode: codeDoc._id,
    usedByUser: userId,
  });

  if (alreadyUsed) {
    return res.status(400).json({
      valid: false,
      message: "Referral code already used by this user",
    });
  }

  // 3. Valid code
  return res.json({
    valid: true,
    discountAmount: codeDoc.discountAmount,
    referralCodeId: codeDoc._id, // IMPORTANT for next API
    affiliateId: codeDoc.affiliate,
  });
}

export async function successfulRedeem(req, res) {
  const { userId, referralCodeId, paymentId } = req.body;

  const codeDoc = await ReferralCode.findById(referralCodeId);
  if (!codeDoc || !codeDoc.isActive) {
    return res.status(400).json({ message: "Invalid referral code" });
  }

  try {
    // 1️⃣ Lock referral usage
    await ReferralUsage.create({
      referralCode: referralCodeId,
      usedByUser: userId,
    });

    // 2️⃣ Ensure wallet exists
    const wallet = await AffiliateWallet.findOneAndUpdate(
      { affiliate: codeDoc.affiliate },
      { $inc: { balance: codeDoc.rewardAmount } },
      { upsert: true, new: true }
    );

    // 3️⃣ Record transaction
    await AffiliateTransaction.create({
      affiliate: codeDoc.affiliate,
      referralCode: referralCodeId,
      usedByUser: userId,
      amount: codeDoc.rewardAmount,
    });

    return res.json({
      success: true,
      message: "Referral redeemed & affiliate rewarded",
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Referral code already used by this user",
      });
    }
    throw err;
  }
}

export const getMyReferralCode = async (req, res) => {
  const affiliateId = req.affiliate.id; // IMPORTANT: affiliate auth
  const { type } = req.query;

  if (!type) {
    return res.status(400).json({
      success: false,
      message: "Referral code type is required",
    });
  }

  const referralCode = await ReferralCode.findOne({
    affiliate: affiliateId,
    type,
    isActive: true,
  }).select("code type discountAmount rewardAmount");

  if (!referralCode) {
    return res.status(404).json({
      success: false,
      message: "Referral code not found for this type",
    });
  }

  return res.json({
    success: true,
    data: {
      code: referralCode.code,
      type: referralCode.type,
      discountAmount: referralCode.discountAmount,
      rewardAmount: referralCode.rewardAmount,
    },
  });
};


/*
export const getMyReferralCode = async (req, res) => {
  const userId = req.user.id;

  const user = await User.findById(userId).select("referralCode");

  if (!user?.referralCode) {
    return res.status(404).json({
      success: false,
      message: "Referral code not found",
    });
  }

  res.json({
    success: true,
    referralCode: user.referralCode,
  });
};
*/

module.exports = {validateReferralCode, successfulRedeem, getMyReferralCode}