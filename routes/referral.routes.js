// routes/referral.routes.js
const express = require("express")

const { getMyReferralCode } = require("../controllers/referral.controller.js")

const router = express.Router();

router.get("/", (req, res) => {
    res.send("Hello World");
})

router.get("/referral-code", getMyReferralCode);

/*
GET /affiliate/referral-code?type=PRE_CONSULTATION
*/

//router.get("/my-code", getMyReferralCode);

module.exports = {router}
