// models/User.js
const mongoose = require("mongoose")

const AffiliateUserSchema = new mongoose.Schema(
  {
    name:  { type: String, required: true },
    email: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
  },
    phone_number: { type: String, unique: true, sparse: true },
    otp: Number,
    refreshToken: String,
    isFirstTimeUser: { type: Boolean, default: true }
  },
);

// UserSchema.index(
//   { email: 1 },
//   {
//     unique: true,
//     partialFilterExpression: {
//       email: { $type: "string", $ne: null, $ne: "" },
//     },
//   }
// );

// UserSchema.index(
//   { phone_number: 1 },
//   {
//     unique: true,
//     partialFilterExpression: {
//       phone_number: { $type: "string", $ne: null, $ne: "" },
//     },
//   }
// );

module.exports =  mongoose.model("AffiliateUser", AffiliateUserSchema)
