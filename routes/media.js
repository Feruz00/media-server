const {
  getAllCourseMedia,
  getCourseMedias,
  createMedia,
  deleteMedias,
  updateMedia,
  deleteMedia,
  getMedia,
  getAllCategoryMedias,
  getCategorySubCategoryMedias,
  getCategoryMedias,
  getShorts,
  getTeacherByIdMedia,
  getShort,
  getShortsList,
} = require("../controller/mediaController");
const { protect, restrictTo, convert } = require("../middleware/jwt");

const router = require("express").Router();

router
  .route("/")
  .post(protect, restrictTo("admin", "superadmin"), createMedia)
  .delete(protect, restrictTo("admin", "superadmin"), deleteMedias);

// middleware filter goy
router.route("/courses").get(convert, getAllCourseMedia);

router.route("/courses/:courseId").get(convert, getCourseMedias); // client ucin gerek

router.route("/category").get(convert, getAllCategoryMedias);
router.route("/category/:categoryId").get(convert, getCategoryMedias);
router
  .route("/category/:categoryId/:subcategoryId")
  .get(getCategorySubCategoryMedias);

router.route("/shorts").get(convert, getShorts);
router.route("/shorts-list").get(convert, getShortsList);
router.route("/shorts/:id").get(convert, getShort);

router
  .route("/:id")
  .get(convert, getMedia)
  .patch(protect, restrictTo("admin", "superadmin"), updateMedia)
  .delete(protect, restrictTo("admin", "superadmin"), deleteMedia);

module.exports = router;
