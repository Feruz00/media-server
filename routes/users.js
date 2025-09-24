const {
  createUser,
  updateUser,
  getUsers,
  getUser,
  deleteUser,
  restoreUser,
  permanentlyDeleteUser,
  deleteUsers,
  importUsersByExcel,
  permanentlyDeleteUsers,
  getUserComments,
  getUserViews,
  getRemainigTimeUser,
} = require("../controller/userController");
const { protect, restrictTo } = require("../middleware/jwt");
const upload = require("../middleware/multerStorage");
const { validateRequest } = require("../middleware/validate-request");

const router = require("express").Router();

router.use(protect, restrictTo("superadmin", "admin"));

router.route("/").get(getUsers).post(createUser);
// .put(deleteUsers);

router
  .route("/:id")
  .get(getUser)
  .delete(deleteUser)
  .patch(validateRequest, updateUser);

router.route("/:id/comments").get(getUserComments);
router.route("/:id/views").get(getUserViews);

router.route("/trash").put(permanentlyDeleteUsers);
router.route("/trash/:id").patch(restoreUser).delete(permanentlyDeleteUser);

router.route("/import").post(upload.single("file"), importUsersByExcel);

module.exports = router;
