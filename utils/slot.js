// slotDatewiseHelpers.js (or at top of appointment.controller.js)
const Slot = require("../models/slots.model");
const Therapist = require("../models/therapist.model");
const moment = require("moment");
const { ObjectId } = require("mongoose").Types;

// Convert DD-MM-YYYY → "YYYY-MM-DD" in IST
const toISTDateString = (ddmmyyyy) =>
  moment(ddmmyyyy, "DD-MM-YYYY").utcOffset(330).format("YYYY-MM-DD");

async function checkSlotExistsDatewise({
  therapistId,
  dateStr,
  startTime,
  endTime,
  sessionType,
  appointmentType,
}) {
  return await Slot.findOne({
    therapist: new ObjectId(therapistId),
    date: dateStr,
    startTime,
    endTime,
    sessionType,
    appointmentType,
    status: "available",
  });
}

async function markSlotsBooked({ therapistId, dateStr, slots, sessionType, appointmentType }) {
  const bulk = Slot.collection.initializeUnorderedBulkOp();
  slots.forEach((slot) => {
    bulk.find({
      therapist: new ObjectId(therapistId),
      date: dateStr,
      startTime: slot.startTime,
      endTime: slot.endTime,
      sessionType,
      appointmentType,
    }).updateOne({ $set: { status: "booked" } });
  });
  if (bulk.length) await bulk.execute();
}

async function markSlotsAvailable({ therapistId, dateStr, slots, sessionType, appointmentType }) {
  const bulk = Slot.collection.initializeUnorderedBulkOp();
  slots.forEach((slot) => {
    bulk.find({
      therapist: new ObjectId(therapistId),
      date: dateStr,
      startTime: slot.startTime,
      endTime: slot.endTime,
      sessionType,
      appointmentType,
    }).updateOne({ $set: { status: "available" } });
  });
  if (bulk.length) await bulk.execute();
}

const getNextAvailableSlot = async (therapistId, appointmentType) => {
  const therapist = await Therapist.findById(therapistId).lean();
  const minAdvanceBookingDays = therapist?.minAdvanceBookingDays ?? 0;

  const todayIST = moment().utcOffset(330).startOf("day");
  const earliestBookableDateIST = todayIST
    .clone()
    .add(minAdvanceBookingDays, "days");
  const earliestStr = earliestBookableDateIST.format("YYYY-MM-DD");

  const nowIST = moment().utcOffset(330);

  const slot = await Slot.find({
    therapist: therapistId,
    appointmentType,
    status: "available",
    date: { $gte: earliestStr },
  })
    .sort({ date: 1, startTime: 1 })
    .lean();

  for (const s of slot) {
    const slotDateTime = moment(
      `${s.date} ${s.startTime}`,
      "YYYY-MM-DD HH:mm"
    ).utcOffset(330, true);
    if (slotDateTime.isBefore(nowIST)) continue;

    return {
      date: s.date,
      startTime: s.startTime,
      endTime: s.endTime,
      sessionType: s.sessionType,
      appointmentType: s.appointmentType,
      slotTemplateId: s._id,
    };
  }

  return null;
};

const getNextAvailableSlotGlobal = async (appointmentType) => {
  const todayIST = moment().utcOffset(330).startOf("day");
  const todayStr = todayIST.format("YYYY-MM-DD");
  const nowIST = moment().utcOffset(330);

  const slots = await Slot.find({
    appointmentType,
    status: "available",
    date: { $gte: todayStr },
  })
    .sort({ date: 1, startTime: 1 })
    .lean();

  for (const s of slots) {
    const slotDateTime = moment(
      `${s.date} ${s.startTime}`,
      "YYYY-MM-DD HH:mm"
    ).utcOffset(330, true);
    if (slotDateTime.isBefore(nowIST)) continue;

    return {
      date: s.date,
      startTime: s.startTime,
      endTime: s.endTime,
      sessionType: s.sessionType,
      appointmentType: s.appointmentType,
      slotTemplateId: s._id,
      therapistId: s.therapist,
    };
  }

  return null;
};

const generate30MinSlots = (startTime, endTime) => {
  const slots = [];

  let [sh, sm] = startTime.split(":").map(Number);
  let [eh, em] = endTime.split(":").map(Number);

  let start = sh * 60 + sm;
  let end = eh * 60 + em;

  while (start < end) {
    const sH = String(Math.floor(start / 60)).padStart(2, "0");
    const sM = String(start % 60).padStart(2, "0");

    const e = start + 30;
    const eH = String(Math.floor(e / 60)).padStart(2, "0");
    const eM = String(e % 60).padStart(2, "0");

    slots.push({
      startTime: `${sH}:${sM}`,
      endTime: `${eH}:${eM}`,
    });

    start = e;
  }

  return slots;
};

// Conflict check for date
const checkDateSlotConflict = async ({ therapistId, date, startTime, endTime }) => {
  const conflict = await Slot.findOne({
    therapist: therapistId,
    date,
    startTime,
    endTime,
  });

  return !!conflict;
};

module.exports = {
  toISTDateString,
  checkSlotExistsDatewise,
  markSlotsBooked,
  markSlotsAvailable,
  checkDateSlotConflict,
  getNextAvailableSlotGlobal,
  getNextAvailableSlot,
  generate30MinSlots
};
