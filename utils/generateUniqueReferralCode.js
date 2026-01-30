const {generateReferralCode} = require('./generateReferralCode.js')

const ReferralCode = require("../models/ReferralCode.js")

async function generateUniqueReferralCode(prefix) {
  let isUnique = false;
  let finalCode;

  while (!isUnique) {
    finalCode = `${prefix}-${generateReferralCode()}`;

    const exists = await ReferralCode.findOne({ code: finalCode });
    if (!exists) {
      isUnique = true;
    }
  }

  return finalCode;
}
