const {
  getJobs,
  createJob,
  deleteJobs,
  deleteJob,
  getJob,
  updateJob,
} = require("../controller/jobsController");
const { protect, restrictTo } = require("../middleware/jwt");

const router = require("express").Router();

router.route("/client").get(getJobs);

router
  .route("/")
  .get(protect, restrictTo("superadmin", "admin"), getJobs)
  .post(protect, restrictTo("superadmin"), createJob)
  .delete(protect, restrictTo("superadmin"), deleteJobs);

router
  .route("/:id")
  .get(protect, restrictTo("superadmin", "admin"), getJob)
  .delete(protect, restrictTo("superadmin"), deleteJob)
  .patch(protect, restrictTo("superadmin"), updateJob);

module.exports = router;
