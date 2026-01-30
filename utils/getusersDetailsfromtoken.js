// helpers/getUserDetailsFromToken.js
const jwt = require("jsonwebtoken");
const Users = require("../models/client.model.js");
const Therapist = require("../models/therapist.model.js");
const Admin = require("../models/admin.model.js");

async function getUserDetailsFromToken(token) {
  if (!token) {
    return {
      ok: false,
      message: "Missing token",
      logout: true,
      notvalid: true,
    };
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const userId = decoded?._id;
    const role = decoded?.role;

    let doc = null;
    if (role === "user") {
      doc = await Users.findById(userId).lean();
    } else if (role === "therapist") {
      doc = await Therapist.findById(userId).lean();
    } else if (role === "admin") {
      doc = await Admin.findById(userId).lean();
    }
     else {
      return {
        ok: false,
        message: "Unknown role in token",
        logout: true,
        notvalid: true,
      };
    }

    if (!doc) {
      return {
        ok: false,
        message: "Account not found",
        logout: true,
        notvalid: true,
      };
    }

    // Remove sensitive fields if present
    delete doc.password;
    delete doc.salt;

    return { ok: true, user: doc, role, decoded };
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return {
        ok: false,
        message: "Token has expired",
        expired: true,
        logout: true,
        notvalid: true,
      };
    }
    return {
      ok: false,
      message: "Invalid token",
      logout: true,
      notvalid: true,
    };
  }
}

module.exports = getUserDetailsFromToken;
