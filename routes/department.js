const {
  getDepartments,
  getDepartment,
  deleteDepartments,
  deleteDepartment,
  updateDepartment,
  createDepartment,
} = require("../controller/departmentController");
const { protect, restrictTo } = require("../middleware/jwt");

const router = require("express").Router();

router.route("/client").get(getDepartments);

router
  .route("/")
  .get(protect, restrictTo("superadmin", "admin"), getDepartments)
  .post(protect, restrictTo("superadmin"), createDepartment)
  .delete(protect, restrictTo("superadmin"), deleteDepartments);

router
  .route("/:id")
  .get(protect, restrictTo("superadmin", "admin"), getDepartment)
  .delete(protect, restrictTo("superadmin"), deleteDepartment)
  .patch(protect, restrictTo("superadmin"), updateDepartment);

module.exports = router;
