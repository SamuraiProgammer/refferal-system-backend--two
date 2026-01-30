const express = require("express");
const router = express.Router();

const {
  sendUserOtp,
  validateUserOtp,
  refreshTokenHandler,
} = require("../controllers/auth.controllers.js");

router.post("/sendUserOtp", sendUserOtp);
router.post("/validateUserOtp", validateUserOtp);
router.post("/refreshToken", refreshTokenHandler);


module.exports = router;
