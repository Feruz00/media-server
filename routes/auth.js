const {
  currentUser,
  update,
  login,
  logout,
  signup,
  verifyMagicCode,
  resendCode,
  signupLimiter,
  verifyCodeLimiter,
  resendCodeLimiter,
} = require("../controller/authController");
const { getRemainigTimeUser } = require("../controller/userController");
const { protect } = require("../middleware/jwt");

const router = require("express").Router();

router.route("/").get(protect, currentUser).put(protect, update).post(login);

router.route("/signup").post(signupLimiter, signup);
router.route("/verify").post(verifyCodeLimiter, verifyMagicCode);

router.route("/resend").post(resendCodeLimiter, resendCode);
router.route("/time/:id").get(getRemainigTimeUser);

router.route("/logout").get(protect, logout);

module.exports = router;
