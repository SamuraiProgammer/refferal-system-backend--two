// services/referral.service.js
const ReferralCode  = require("../models/ReferralCode.js")

const {generateUniqueReferralCode} = require("../utils/generateUniqueReferralCode.js")

async function generateReferralCodesForAffiliate(affiliateId) {
  // 1. Check if codes already exist (VERY IMPORTANT)
  const existingCodes = await ReferralCode.find({ affiliate: affiliateId });

  if (existingCodes.length > 0) {
    return existingCodes; // prevent regeneration
  }

  // 2. Define code configs (easy to extend later)
  const codeConfigs = [
    {
      type: "PRE_CONSULTATION",
      prefix: "TWP-PRE",
      discountAmount: 20,
    },
    {
      type: "PRODUCTIVITY",
      prefix: "TWP-PRO",
      discountAmount: 20,
    },
    {
      type: "THOUGHTLY",
      prefix: "TWP-THO",
      discountAmount: 20,
    },
  ];

  const createdCodes = [];

  // 3. Generate & save codes
  for (const config of codeConfigs) {
    const code = await generateUniqueReferralCode(config.prefix);

    const referralCode = await ReferralCode.create({
      code,
      affiliate: affiliateId,
      type: config.type,
      discountAmount: config.discountAmount,
      isActive: true,
    });

    createdCodes.push(referralCode);
  }

  return createdCodes;
}

module.exports = {generateReferralCodesForAffiliate}

