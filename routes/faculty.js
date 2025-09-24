const {
  getFaculties,
  createFaculty,

  updateFaculty,

  deleteFaculties,
  getFaculty,
  deleteFaculty,
} = require("../controller/facultyController");
const { protect, restrictTo } = require("../middleware/jwt");

const router = require("express").Router();

router
  .route("/")
  .get(protect, restrictTo("superadmin", "admin"), getFaculties)
  .post(protect, restrictTo("superadmin"), createFaculty)
  .delete(protect, restrictTo("superadmin"), deleteFaculties);

router
  .route("/:id")
  .get(protect, restrictTo("superadmin", "admin"), getFaculty)
  .delete(protect, restrictTo("superadmin"), deleteFaculty)
  .patch(protect, restrictTo("superadmin"), updateFaculty);

module.exports = router;
