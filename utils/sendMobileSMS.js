// utils/sms/sendMobileSMS.js
const axios = require("axios");

/**
 * Send OTP SMS
 * @param {string} phoneNumber - local/national number (e.g. "9876543210")
 * @param {string} countryCode - e.g. "+91" or "91"
 * @param {string|number} otp
 * @returns {{ ok: boolean, raw: any, status?: string, msgId?: string }}
 */
async function sendMobileSMS(phoneNumber, countryCode, otp) {
  // sanitize inputs
  const cc = String(countryCode || "").replace(/\D/g, ""); // "91"
  const num = String(phoneNumber || "").replace(/\D/g, ""); // "9876543210"
  if (!cc || !num) {
    return { ok: false, raw: null };
  }

  // Many gateways want "919876543210" (no plus)
  const msisdn = `${cc}${num}`;

  const params = {
    username: process.env.SMS_USERNAME || "manopath",
    message: `Your OTP is ${otp}. Please do not share this OTP with anyone. This OTP is valid for the next 10 minutes. – OneKeyCare`,
    sendername:  process.env.SMS_SENDER || "OKPATH",
    smstype: "TRANS",
    numbers: msisdn,
    apikey: process.env.SMS_API_KEY || "b1fe9169-8a78-4b2a-acbb-6d21707d5be1",
    peid: process.env.SMS_PEID || "1201159411077301063",
    templateid:  process.env.SMS_TEMPLATE_ID || "1207175510464868564",
  };

  const url = process.env.SMS_URL || "https://sms.bulksmsind.in/v2/sendSMS";

  try {
    const qs = new URLSearchParams(params);
    const { data } = await axios.get(`${url}?${qs.toString()}`);

    const responseData = data[0];

    // Expecting something like:
    // { "msg":"Successfully submitted","cost":1,"msgId":"34567","status":"success" }
    const ok = responseData && String(responseData.status).toLowerCase() === "success";

    return {
      ok,
      raw: responseData,
      status: responseData?.status,
      msgId: responseData?.msgId,
    };
  } catch (error) {
    console.error(
      "SMS error:",
      error.response ? error.response.data : error.message
    );
    return { ok: false, raw: error?.response?.data || error?.message };
  }
}

module.exports = sendMobileSMS;
