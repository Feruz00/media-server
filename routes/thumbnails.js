const {
  uploadFile,
  deleteFile,

  recoverFile,
  permanentlyDeleteFile,
} = require("../controller/handleFileController");
const { protect } = require("../middleware/jwt");
const multerOptions = require("../middleware/multerStorage");
const { Thumbnails } = require("../models");
const router = require("express").Router();

router.use(protect);

router.route("/").post(multerOptions.single("file"), uploadFile(Thumbnails));

router.route("/:id").delete(deleteFile(Thumbnails));

router.put("/restore/:id", recoverFile(Thumbnails));
router.delete("/permanently/:id", permanentlyDeleteFile(Thumbnails));

module.exports = router;
