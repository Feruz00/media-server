const {
  getMediaComments,
  getCommentReplies,
  createComment,
  deleteComment,
} = require("../controller/commentsController");
const { protect, convert } = require("../middleware/jwt");

const router = require("express").Router();

router.use(convert);

router.route("/").post(createComment);
router.route("/:id").delete(deleteComment);

router.route("/media/:mediaId").get(getMediaComments);
router.route("/reply/:commentId").get(getCommentReplies);

module.exports = router;
