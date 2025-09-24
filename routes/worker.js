const {
  getWorkers,
  createWorker,
  deleteWorker,
  deleteWorkers,
  getWorker,
  updateWorker,
} = require("../controller/workerController");
const { protect, restrictTo } = require("../middleware/jwt");

const router = require("express").Router();

router
  .route("/")
  .get(protect, restrictTo("superadmin", "admin"), getWorkers)
  .post(protect, restrictTo("superadmin"), createWorker)
  .delete(protect, restrictTo("superadmin"), deleteWorkers);

router
  .route("/:id")
  .get(protect, restrictTo("superadmin", "admin"), getWorker)
  .delete(protect, restrictTo("superadmin"), deleteWorker)
  .patch(protect, restrictTo("superadmin"), updateWorker);

module.exports = router;
