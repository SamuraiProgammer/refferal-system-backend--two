require("dotenv").config();
const { google } = require("googleapis");

const SERVICE_ACCOUNT_KEY_FILE = process.env.GOOGLE_SERVICE_ACCOUNT;
const SCOPES = ["https://www.googleapis.com/auth/calendar"];

const auth = new google.auth.JWT({
  keyFile: SERVICE_ACCOUNT_KEY_FILE,
  scopes: SCOPES,
  subject: "support@ensolab.in", // Replace with the email of an admin user in your Google Workspace
});

const calendar = google.calendar({ version: "v3", auth });

async function createCalendarEvent(eventDetails) {
  try {
    const event = {
      summary: eventDetails.summary,
      description: eventDetails.description,
      start: { 
        dateTime: eventDetails.startTime, 
        timeZone: "Asia/Kolkata" 
      },
      end: { 
        dateTime: eventDetails.endTime, 
        timeZone: "Asia/Kolkata" 
      },
      attendees: eventDetails.attendees.map((email) => ({ 
        email,
        responseStatus: "accepted", // Mark them as accepted
        optional: false // Make them mandatory participants
      })),
      conferenceData: {
        createRequest: {
          requestId: `meet-${Date.now()}`,
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
      // Allow both participants to invite others if needed
      guestsCanInviteOthers: false, // Set to true if they should be able to invite others
      guestsCanModify: false, // Participants cannot modify the event
      guestsCanSeeOtherGuests: true, // They can see each other
      anyoneCanAddSelf: false, // Only invited people can join
      sendNotifications: true,
      sendUpdates: "all", // Send notifications to all attendees
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 30 },
          { method: "popup", minutes: 10 },
        ],
      },
      colorId: "9",
      // Make sure the event is visible and accessible
      transparency: "opaque", // "opaque" shows as busy, "transparent" as free
      visibility: "default", // "default", "public", "private", "confidential"
    };

    const response = await calendar.events.insert({
      calendarId: "primary",
      resource: event,
      sendUpdates: "all", // This sends invitations
      conferenceDataVersion: 1,
    });

    console.log("📅 Google Calendar Event Created:");
    console.log("   Summary:", response.data.summary);
    console.log("   Start:", response.data.start.dateTime);
    console.log("   End:", response.data.end.dateTime);
    console.log("   Meet Link:", response.data.hangoutLink);
    console.log("   Attendees:", response.data.attendees?.map(a => a.email).join(", "));
    console.log("   Event Status:", response.data.status);

    return response.data;
  } catch (error) {
    console.error("❌ Error creating calendar event:", error.message);
    if (error.response?.data) {
      console.error("   Error details:", JSON.stringify(error.response.data, null, 2));
    }
    throw error;
  }
}

module.exports = { createCalendarEvent };
