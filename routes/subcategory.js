const { deleteCategories } = require("../controller/categoryController");
const {
  getSubCategories,
  getSubCategory,
  deleteSubCategory,
  updateSubCategory,
  createSubCategory,
} = require("../controller/subcategoryController");
const { protect, restrictTo } = require("../middleware/jwt");
const setIncludes = require("../middleware/setIncludes");

const router = require("express").Router();

// for client
router.route("/client").get(setIncludes(true), getSubCategories);
router.route("/client/:id").get(setIncludes(true), getSubCategory);

// for admin
router
  .route("/")
  .get(protect, restrictTo("superadmin", "admin"), getSubCategories)
  .post(protect, restrictTo("superadmin"), createSubCategory)
  .delete(protect, restrictTo("superadmin"), deleteCategories);

router
  .route("/:id")
  .get(protect, restrictTo("superadmin", "admin"), getSubCategory)
  .delete(protect, restrictTo("superadmin"), deleteSubCategory)
  .patch(protect, restrictTo("superadmin"), updateSubCategory);

module.exports = router;
