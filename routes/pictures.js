const {
  uploadFile,
  deleteFile,

  recoverFile,
  permanentlyDeleteFile,
} = require("../controller/handleFileController");
const { protect } = require("../middleware/jwt");
const multerOptions = require("../middleware/multerStorage");
const { Pictures } = require("../models");
const router = require("express").Router();

router.use(protect);

router.route("/").post(multerOptions.single("file"), uploadFile(Pictures));

router.route("/:id").delete(deleteFile(Pictures));

router.put("/restore/:id", recoverFile(Pictures));
router.delete("/permanently/:id", permanentlyDeleteFile(Pictures));

module.exports = router;
