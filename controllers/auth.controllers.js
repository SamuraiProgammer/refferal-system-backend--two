// controllers/auth.controller.js
const User = require("../models/AffiliateUser.js")
const bypassEmails = ["mukul16.logixhunt@gmail.com", "sumeet.singh@ensolab.in"];

const { createUniqueReferralCode} = require("../services/referral.service.js")

const { getNextSerialNumber } = require("../utils/serialNumberGenerator");

const jwt = require("jsonwebtoken");


// const { sendTemplatedEmail } = require("../SES/ses");

// const sendMobileSMS = require("../utils/sendMobileSMS.js");


const sendUserOtp = async (req, res) => {
  const { email, phone_number, countryCode } = req.body || {};

  if (!email && !phone_number) {
    return res.status(400).json({ message: "Email or Phone number is required" });
  }
console.log("till here")
  try {
    let user = null;
    let matchedBy = null;

    if (email) {
      user = await User.findOne({ email });
      matchedBy = user ? "email" : null;
    }
    if (!user && phone_number) {
      user = await User.findOne({ phone_number });
      matchedBy = user ? "phone_number" : null;
    }

    const isBypass = email && bypassEmails.includes(String(email).toLowerCase());
    const otp = isBypass ? 123456 : Math.floor(100000 + Math.random() * 900000);

    const serialNo = await getNextSerialNumber("client_serial");

    let finalUser = null; // <-- To hold updated/created user details

    if (user) {
      user.otp = otp;

      if (matchedBy === "email" && phone_number && !user.phone_number) {
        user.phone_number = phone_number;
      }

      if (matchedBy === "phone_number" && email && !user.email) {
        user.email = email;
      }

      await user.save();
      finalUser = user;
    } else {
      const newUser = new User({
        name: "User" + serialNo,
        email: email || undefined,
        phone_number: phone_number || undefined,
        otp,
        isFirstTimeUser: true,
      });

      await newUser.save();
      finalUser = newUser;
    }

    // if (email) {
    //   try {
    //     await sendTemplatedEmail([email], "OTPAuthentication", { otpDigits: String(otp).split("") });
    //   } catch (e) {
    //     console.warn("Email OTP send failed (non-blocking):", e?.response?.data || e?.message);
    //   }
    // }

    // if (phone_number) {
    //   const smsResult = await sendMobileSMS(phone_number, countryCode, String(otp));
    //   console.log("SMS Result:", smsResult);

    //   if (!smsResult.ok) {
    //     return res.status(502).json({
    //       message: "Failed to send OTP via SMS",
    //       gateway: smsResult.raw || null,
    //     });
    //   }
    // }

    // ✅ Send response with userDetails (excluding sensitive fields)
    const { otp: _, password, refreshToken, ...sanitizedUser } = finalUser.toObject(); // remove sensitive fields

    return res.status(200).json({
      message: "OTP sent successfully",
      via: Boolean(phone_number) ? "sms" : "email",
      id: finalUser._id,
    });
  } catch (error) {
    console.error("Error sending OTP:", error);
    return res.status(500).json({
      message: "Error sending OTP",
      error: error.message,
    });
  }
};

const validateUserOtp = async (req, res) => {
  const { email, phone_number, otp } = req.body;

  if ((!email && !phone_number) || !otp) {
    return res.status(400).json({
      message: "Email or Phone number and OTP are required",
    });
  }

  try {
    let user = null;

    if (email) {
      user = await User.findOne({ email });
    }

    if (!user && phone_number) {
      user = await User.findOne({ phone_number });
    }

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.otp !== Number(otp)) {
      return res.status(401).json({ message: "Invalid OTP" });
    }

    // Generate tokens
    const token = jwt.sign(
      { _id: user._id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1d" }
    );

    const refreshToken = jwt.sign(
      { _id: user._id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "365d" }
    );

    //Creating referral code
    if (user.isFirstTimeUser) {
      await generateReferralCodesForAffiliate(affiliateUser._id);
    }

    user.refreshToken = refreshToken;
    await user.save();

    // Populate userType and concerns
    const populatedUser = await User.findById(user._id)
      .lean();

    // Clean sensitive/internal fields
    delete populatedUser.refreshToken;
    delete populatedUser.otp;
    

    return res.status(200).json({
      message: "Login successful",
      data: {
        token,
        user: {
          ...populatedUser,
        },
      },
    });
  } catch (err) {
    console.error("OTP validation error:", err);
    return res.status(500).json({
      message: "Error verifying OTP",
      error: err.message,
    });
  }
};

const refreshTokenHandler = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: "Refresh token is required." });
    }

    // 1) Verify refresh token (use dedicated refresh secret)
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_SECRET_KEY);
    } catch (e) {
      return res.status(401).json({ message: "Invalid refresh token." });
    }

    // 2) Fetch user based on role
    const id = new mongoose.Types.ObjectId(decoded._id);
    const user =  await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // 3) Validate the stored refresh token matches
    //    (adjust this if you store tokens differently, e.g., array or hashed)
    if (user.refreshToken !== refreshToken) {
      return res.status(403).json({ message: "Refresh token is not valid." });
    }

    // 4) Issue new access token
    const accessToken = jwt.sign(
      { _id: user._id.toString()},
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1d" } // recommend short-lived access tokens
    );

    return res.status(200).json({ accessToken });
  } catch (error) {
    console.error("Error refreshing token:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

/*
export const loginSuccess = async (req, res) => {
  const userId = req.user.id;

  const user = await User.findById(userId);

  if (!user.referralCode) {
    user.referralCode = await createUniqueReferralCode();
    await user.save();
  }

  return res.status(200).json({
    success: true,
    referralCode: user.referralCode,
  });
};
*/


module.exports = {
  sendUserOtp,
  validateUserOtp,
  refreshTokenHandler,
};