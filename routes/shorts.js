const router = require("express").Router();

const { getFirstShort, getShorts } = require("../controller/shortsController");
const { protect, convert } = require("../middleware/jwt");

router.use(convert);

router.route("/").post(getFirstShort);
router.route("/:id").get(getShorts);

module.exports = router;
