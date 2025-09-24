const { getCNews, getCNew } = require("../controller/cnewController");
const { protect, convert } = require("../middleware/jwt");

const router = require("express").Router();

// router.use(protect);

router.route("/").get(convert, getCNews);
router.route("/:id").get(convert, getCNew);

module.exports = router;
