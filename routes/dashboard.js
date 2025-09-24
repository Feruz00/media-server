const { getDashboardData } = require("../controller/dashboardController");
const { protect, restrictTo } = require("../middleware/jwt");

const router = require("express").Router();

router
  .route("/")
  .get(protect, restrictTo("superadmin", "admin"), getDashboardData);

module.exports = router;
