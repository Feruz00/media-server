const {
  getStudents,
  createStudent,
  deleteStudent,
  deleteStudents,
  getStudent,
  updateStudent,
} = require("../controller/studentController");
const { protect, restrictTo } = require("../middleware/jwt");

const router = require("express").Router();

router
  .route("/")
  .get(protect, restrictTo("superadmin", "admin"), getStudents)
  .post(protect, restrictTo("superadmin"), createStudent)
  .delete(protect, restrictTo("superadmin"), deleteStudents);

router
  .route("/:id")
  .get(protect, restrictTo("superadmin", "admin"), getStudent)
  .delete(protect, restrictTo("superadmin"), deleteStudent)
  .patch(protect, restrictTo("superadmin"), updateStudent);

module.exports = router;
