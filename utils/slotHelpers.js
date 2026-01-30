// utils/slotHelpers.js
const { toHHMM } = require("./constant");

const areSlotsConsecutive = (slots) => {
  if (slots.length < 2) return true;

  const toMinutes = (t) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };

  for (let i = 0; i < slots.length - 1; i++) {
    if (toMinutes(slots[i].endTime) !== toMinutes(slots[i + 1].startTime)) {
      return false;
    }
  }
  return true;
};

const normalizeAndSortSlots = (slots) =>
  slots
    .map(s => ({
      startTime: toHHMM(s.startTime),
      endTime: toHHMM(s.endTime),
    }))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

module.exports = { areSlotsConsecutive, normalizeAndSortSlots };
