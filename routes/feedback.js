const { default: rateLimit } = require("express-rate-limit");
const {
  getFeedbacks,
  createFeedback,
  deleteFeedback,
  deleteFeedbacks,
  getFeedback,
} = require("../controller/feedbackController");
const { protect, restrictTo } = require("../middleware/jwt");

const router = require("express").Router();

const feedbackLimiter = rateLimit({
  windowMs: 20 * 60 * 1000, // 15 minutes
  max: 5,
  keyGenerator: (req) => {
    return req.ip; // Or req.user.id if using authentication
  },
  handler: (req, res, next, options) => {
    console.log(`Rate limit hit for ${req.ip}`);
    res.status(options.statusCode).json({
      status: "fail",
      message: "Siz diňe 15 minutda 2 gezek teswir ugratyp bilersiňiz.",
    });
  },
  standardHeaders: true,
  legacyHeaders: false,
});
router
  .route("/")
  .get(protect, restrictTo("superadmin"), getFeedbacks)
  .post(feedbackLimiter, createFeedback)
  .delete(protect, restrictTo("superadmin"), deleteFeedbacks);

router
  .route("/:id")
  .get(protect, restrictTo("superadmin"), getFeedback)
  .delete(protect, restrictTo("superadmin"), deleteFeedback);

module.exports = router;
