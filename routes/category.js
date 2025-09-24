const {
  getCategories,
  getCategory,
  createCategory,
  deleteCategories,
  deleteCategory,
  updateCategory,
} = require("../controller/categoryController");
const { protect, restrictTo } = require("../middleware/jwt");
const setIncludes = require("../middleware/setIncludes");

const router = require("express").Router();

// for client
router.route("/client").get(setIncludes(true), getCategories);
router.route("/client/:id").get(setIncludes(true), getCategory);

// for admin
router
  .route("/")
  .get(protect, restrictTo("superadmin", "admin"), getCategories)
  .post(protect, restrictTo("superadmin"), createCategory)
  .delete(protect, restrictTo("superadmin"), deleteCategories);

router
  .route("/:id")
  .get(protect, restrictTo("superadmin", "admin"), getCategory)
  .delete(protect, restrictTo("superadmin"), deleteCategory)
  .patch(protect, restrictTo("superadmin"), updateCategory);

module.exports = router;
