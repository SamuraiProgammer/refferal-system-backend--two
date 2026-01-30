const { Types: { ObjectId } } = require("mongoose");

const oidEq = (a, b) => String(a) === String(b);

const findPrevIndex = (user, therapistId) =>
  (user.previous_therapists || []).findIndex(p => oidEq(p.therapist_id, therapistId));

/** Push current therapist to previous_therapists (upsert), then clear current */
function moveCurrentToPrevious(user, { status = "terminated", preserveDiscount = true, now = new Date() } = {}) {
  if (!user?.current_therapist?.therapist_id) return;

  const tid = user.current_therapist.therapist_id;
  const discount = preserveDiscount ? (user.current_therapist.discount || 0) : 0;
  const i = findPrevIndex(user, tid);

  if (i >= 0) {
    // update existing previous entry
    user.previous_therapists[i].status = status;
    user.previous_therapists[i].discount = discount;
    user.previous_therapists[i].updated_at = now;
  } else {
    user.previous_therapists.push({
      therapist_id: tid,
      status,
      discount,
      updated_at: now,
    });
  }

  user.current_therapist = null;
}

/** Set current therapist; also remove same therapist from previous_therapists (no double presence) */
function setCurrentTherapist(user, { therapistId, status = "ongoing", discount = 0, now = new Date() } = {}) {
  if (!user.previous_therapists) user.previous_therapists = [];
  const i = findPrevIndex(user, therapistId);
  if (i >= 0) user.previous_therapists.splice(i, 1); // ensure not present in both places

  user.current_therapist = {
    therapist_id: new ObjectId(therapistId),
    status,
    discount,
    updated_at: now,
  };
}

/** If duplicates snuck into previous_therapists, keep one (most recent updated_at) */
function dedupePreviousTherapists(user) {
  if (!Array.isArray(user.previous_therapists)) {
    user.previous_therapists = [];
    return;
  }
  const byId = new Map();
  for (const p of user.previous_therapists) {
    const key = String(p.therapist_id);
    if (!byId.has(key)) byId.set(key, p);
    else {
      const cur = byId.get(key);
      const newer = (new Date(p.updated_at || 0)) > (new Date(cur.updated_at || 0)) ? p : cur;
      byId.set(key, { ...cur, ...newer });
    }
  }
  user.previous_therapists = Array.from(byId.values());
}

/** Handy “replace current with new therapist” flow (safe + dedup) */
function replaceCurrentTherapist(user, newTherapistId, { newStatus = "ongoing", movedStatus = "terminated", discount = 0 } = {}) {
  const now = new Date();
  const existingCurrent = user?.current_therapist?.therapist_id;

  if (existingCurrent && !oidEq(existingCurrent, newTherapistId)) {
    moveCurrentToPrevious(user, { status: movedStatus, preserveDiscount: true, now });
  }

  if (!existingCurrent || !oidEq(existingCurrent, newTherapistId)) {
    setCurrentTherapist(user, { therapistId: newTherapistId, status: newStatus, discount, now });
  } else {
    // same therapist stays current; just update status/timestamp
    user.current_therapist.status = newStatus;
    user.current_therapist.updated_at = now;
  }

  dedupePreviousTherapists(user);
}

module.exports = {
  moveCurrentToPrevious,
  setCurrentTherapist,
  dedupePreviousTherapists,
  replaceCurrentTherapist,
  oidEq,
};