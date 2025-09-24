const {
  likeMedia,
  dislikeMedia,
  getLikes,
} = require("../controller/likeController");
const { protect } = require("../middleware/jwt");

const router = require("express").Router();

router.use(protect);

router.post("/like/:mediaId", likeMedia);
router.post(
  "/dislike/:mediaId",

  dislikeMedia
);
router.get("/like/:mediaId", getLikes);

module.exports = router;
