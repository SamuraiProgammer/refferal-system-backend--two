const Notification = require("../models/notification.model");

async function createNotification({
  heading,
  description,
  therapistId,
  clientId,
  appointmentId,
  type,
}) {
  try {
    const notification = await Notification.create({
      heading,
      description,
      therapistId,
      clientId,
      appointmentId: appointmentId || null,
      type,
    });
    return notification;
  } catch (err) {
    console.error("Error creating notification:", err);
    return null;
  }
}

module.exports = { createNotification };