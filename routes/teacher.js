const {
  getTeachers,
  getTeacher,
  createTeacher,
  deleteTeachers,
  deleteTeacher,
  updateTeacher,
} = require("../controller/teachersController");
const { protect, restrictTo } = require("../middleware/jwt");
const setIncludes = require("../middleware/setIncludes");

const router = require("express").Router();

router.route("/client").get(getTeachers);
router.route("/client/:id").get(setIncludes(true), getTeacher);

router
  .route("/")
  .get(protect, restrictTo("superadmin", "admin"), getTeachers)
  .post(protect, restrictTo("superadmin"), createTeacher)
  .delete(protect, restrictTo("superadmin"), deleteTeachers);

router
  .route("/:id")
  .get(protect, restrictTo("superadmin", "admin"), getTeacher)
  .delete(protect, restrictTo("superadmin"), deleteTeacher)
  .patch(protect, restrictTo("superadmin"), updateTeacher);

module.exports = router;
