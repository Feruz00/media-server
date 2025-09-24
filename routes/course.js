const {
  getCourses,
  createCourse,
  deleteCourses,
  getCourse,
  deleteCourse,
  updateCourse,
} = require("../controller/coursesController");
const { protect, restrictTo, convert } = require("../middleware/jwt");

const router = require("express").Router();

router.route("/client").get(convert, getCourses);

router.route("/client/:id").get(convert, getCourse);

router
  .route("/")
  .get(protect, restrictTo("superadmin", "admin"), getCourses)
  .post(protect, restrictTo("superadmin"), createCourse)
  .delete(protect, restrictTo("superadmin"), deleteCourses);

router
  .route("/:id")
  .get(protect, restrictTo("superadmin", "admin"), getCourse)
  .delete(protect, restrictTo("superadmin"), deleteCourse)
  .patch(protect, restrictTo("superadmin"), updateCourse);

module.exports = router;
