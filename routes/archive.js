const {
  getArhieves,
  restoreArchieve,
  removeArchieve,
} = require("../controller/arhieveController");
const { protect, restrictTo } = require("../middleware/jwt");

const router = require("express").Router();

router.use(protect, restrictTo("superadmin"));
router.get("/", getArhieves);

router.post("/restore", restoreArchieve);

router.post("/remove", removeArchieve);

module.exports = router;
