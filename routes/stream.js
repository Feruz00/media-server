const {
  streamController,
  updateWatchProgress,
} = require("../controller/streamController");
const { convert } = require("../middleware/jwt");

const router = require("express").Router();

router.route("/:id").get(streamController);
router.route("/progress").post(convert, updateWatchProgress);
module.exports = router;
