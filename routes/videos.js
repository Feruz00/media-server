const {
  uploadFile,
  deleteFile,

  recoverFile,
  permanentlyDeleteFile,
} = require("../controller/handleFileController");
const { protect } = require("../middleware/jwt");
const multerOptions = require("../middleware/multerStorage");
const { Videos } = require("../models");
const router = require("express").Router();

router.use(protect);

router.route("/").post(multerOptions.single("file"), uploadFile(Videos));

router.route("/:id").delete(deleteFile(Videos));

router.put("/restore/:id", recoverFile(Videos));
router.delete("/permanently/:id", permanentlyDeleteFile(Videos));

module.exports = router;
