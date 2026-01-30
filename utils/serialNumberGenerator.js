const Counter = require("../models/counter.model.js"); // Adjust path if needed

const PREFIX_MAP = {
  client_serial: "USR",
  therapist_serial: "THR",
  appointment_serial: "APT",
  invoice_serial: "INV",
};

const ALLOWED_TYPES = [
  "appointment_serial",
  "invoice_serial",
  "client_serial",
  "therapist_serial",
];

async function getNextSerialNumber(type) {
  if (!ALLOWED_TYPES.includes(type)) {
    throw new Error(`Invalid serial type: ${type}`);
  }

  // Atomic increment or create
  const counter = await Counter.findOneAndUpdate(
    { type },
    { $inc: { seq: 1 } },
    { upsert: true, new: true }
  );

  const prefix = PREFIX_MAP[type] || "";
  const seq = counter.seq || 1;

  // e.g., APT00001
  return `${prefix}${String(seq).padStart(5, "0")}`;
}
function getUTCDateFromIST(bookingDate, timeStr) {
  const [hours, minutes, seconds] = timeStr.split(":").map(Number);

  const dateObj = new Date(bookingDate);
  dateObj.setUTCHours(hours - 5); // UTC = IST - 5h
  dateObj.setUTCMinutes(minutes - 30); // UTC = IST - 30m
  dateObj.setUTCSeconds(seconds || 0);

  return new Date(dateObj.getTime());
}

module.exports = { getNextSerialNumber, getUTCDateFromIST };
