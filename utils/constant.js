const Razorpay = require("razorpay");
const mongoose = require("mongoose");
const moment = require("moment");
const SESSION_TYPE = ["in_person", "video"];
const APPOINTMENT_TYPE = ["preconsultation", "session", "affordable"];

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET;

const indiaStates = [
  {
    state_id: 1,
    state_name: "Andaman and Nicobar Islands",
    location: "Islands",
  },
  { state_id: 2, state_name: "Andhra Pradesh", location: "Southern India" },
  {
    state_id: 3,
    state_name: "Arunachal Pradesh",
    location: "North-Eastern India",
  },
  { state_id: 4, state_name: "Assam", location: "North-Eastern India" },
  { state_id: 5, state_name: "Bihar", location: "Eastern India" },
  { state_id: 6, state_name: "Chandigarh", location: "Northern India" },
  { state_id: 7, state_name: "Chhattisgarh", location: "Central India" },
  {
    state_id: 8,
    state_name: "Dadra and Nagar Haveli",
    location: "Western India",
  },
  { state_id: 9, state_name: "Daman and Diu", location: "Western India" },
  { state_id: 10, state_name: "Delhi", location: "Northern India" },
  { state_id: 11, state_name: "Goa", location: "Western India" },
  { state_id: 12, state_name: "Gujarat", location: "Western India" },
  { state_id: 13, state_name: "Haryana", location: "Northern India" },
  { state_id: 14, state_name: "Himachal Pradesh", location: "Northern India" },
  { state_id: 15, state_name: "Jammu and Kashmir", location: "Northern India" },
  { state_id: 16, state_name: "Jharkhand", location: "Eastern India" },
  { state_id: 17, state_name: "Karnataka", location: "Southern India" },
  { state_id: 18, state_name: "Kerala", location: "Southern India" },
  { state_id: 19, state_name: "Ladakh", location: "Northern India" },
  { state_id: 20, state_name: "Lakshadweep", location: "Islands" },
  { state_id: 21, state_name: "Madhya Pradesh", location: "Central India" },
  { state_id: 22, state_name: "Maharashtra", location: "Western India" },
  { state_id: 23, state_name: "Manipur", location: "North-Eastern India" },
  { state_id: 24, state_name: "Meghalaya", location: "North-Eastern India" },
  { state_id: 25, state_name: "Mizoram", location: "North-Eastern India" },
  { state_id: 26, state_name: "Nagaland", location: "North-Eastern India" },
  { state_id: 27, state_name: "Odisha", location: "Eastern India" },
  { state_id: 28, state_name: "Puducherry", location: "Southern India" },
  { state_id: 29, state_name: "Punjab", location: "Northern India" },
  { state_id: 30, state_name: "Rajasthan", location: "Western India" },
  { state_id: 31, state_name: "Sikkim", location: "North-Eastern India" },
  { state_id: 32, state_name: "Tamil Nadu", location: "Southern India" },
  { state_id: 33, state_name: "Telangana", location: "Southern India" },
  { state_id: 34, state_name: "Tripura", location: "North-Eastern India" },
  { state_id: 35, state_name: "Uttar Pradesh", location: "Northern India" },
  { state_id: 36, state_name: "Uttarakhand", location: "Northern India" },
  { state_id: 37, state_name: "West Bengal", location: "Eastern India" },
];

async function createPartialRefund(paymentId, amountInPaise, context, additionalNotes = {}) {
  try {
    const contextReasonMap = {
      therapist_cancel: "Therapist cancelled the appointment",
      client_cancel: "Client cancelled the appointment",
      double_booking: "Slot conflict - auto refund",
      no_show: "Auto refund due to no-show",
      admin_override: "Refund manually processed by admin",
      system_auto: "Auto-triggered refund by system",
    };

    const reason = contextReasonMap[context] || "Refund processed";
    const processedBy = context === "admin_override" ? "admin" : "system";

    const refund = await razorpay.payments.refund(paymentId, {
      amount: amountInPaise,
      speed: "optimum",
      notes: {
        reason,
        processed_by: processedBy,
        ...additionalNotes,
      },
    });

    console.log(`✅ Refund of ₹${amountInPaise / 100} processed:`, refund?.id);
    return refund;
  } catch (error) {
    console.error("❌ Error during refund:", error?.message || error);
    throw error;
  }
}

const toObjectId = (v) =>
  typeof v === "string" && mongoose.Types.ObjectId.isValid(v)
    ? new mongoose.Types.ObjectId(v)
    : null;

const normalizeIdArray = (arr = []) => {
  if (!Array.isArray(arr)) return [];
  const out = [];
  for (const v of arr) {
    const id = toObjectId(v);
    if (id) out.push(String(id)); // dedupe using string
  }
  // return as ObjectIds, deduped
  return [...new Set(out)].map((s) => new mongoose.Types.ObjectId(s));
};

// Normalize input time to "HH:mm"
const toHHMM = (t) => {
  if (!t) throw new Error("Time required");
  const parts = t.split(":").map((x) => x.trim());
  if (parts.length < 2) throw new Error("Invalid time format");
  const hh = parts[0].padStart(2, "0");
  const mm = parts[1].padStart(2, "0");
  return `${hh}:${mm}`;
};

// Returns a Date that represents IST midnight in UTC for the given DD-MM-YYYY
const getISTMidnightAsUTCDate = (ddmmyyyy) =>
  moment(ddmmyyyy, "DD-MM-YYYY").add(5, "hours").add(30, "minutes").toDate();

// Returns true if two slot arrays (HH:mm) represent the same set in order
const sameSlots = (a = [], b = []) => {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (toHHMM(a[i].startTime) !== toHHMM(b[i].startTime)) return false;
    if (toHHMM(a[i].endTime)   !== toHHMM(b[i].endTime))   return false;
  }
  return true;
};

// Helper to find the minimum valid session price
const getLowestSessionPrice = (pricing) => {
  if (!pricing) return 0;

  // Flatten all numeric values from both in_person and online categories
  const prices = [
    pricing.online?.["30"],
    pricing.online?.["50"],
    pricing.online?.["60"],
    pricing.in_person?.["30"],
    pricing.in_person?.["50"],
    pricing.in_person?.["60"],
  ].filter((p) => typeof p === "number" && p > 0);

  // Return minimum or 0 if no valid prices
  return prices.length ? Math.min(...prices) : 0;
};

module.exports = {
  SESSION_TYPE,
  APPOINTMENT_TYPE,
  indiaStates,
  createPartialRefund,
  normalizeIdArray,
  toObjectId,
  toHHMM,
  getISTMidnightAsUTCDate,
  sameSlots,
  getLowestSessionPrice,
  razorpay,
  RAZORPAY_WEBHOOK_SECRET,
};
