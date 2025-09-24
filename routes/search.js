const { getSearch } = require("../controller/searchController");
const { protect, restrictTo, checkUserDegree } = require("../middleware/jwt");

const router = require("express").Router();

router.route("/").get(getSearch);
module.exports = router;
