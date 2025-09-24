const { protect } = require("../middleware/jwt");
const {
  getTeacherUploadedCount,
  getStudentViewedCount,
} = require("../controller/reportController");
const router = require("express").Router();

router.route("/upload").get(protect, getTeacherUploadedCount);
router.route("/views").get(protect, getStudentViewedCount);

module.exports = router;
