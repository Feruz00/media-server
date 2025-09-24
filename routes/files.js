const {
  uploadFile,
  deleteFile,
  getAll,
  getOne,
  multipleUpload,
  recoverFile,
  permanentlyDeleteFile,
} = require("../controller/fileController");

const multerOptions = require("../middleware/multerOptions");

const multer = require("multer");

const router = require("express").Router();

router.route("/").get(getAll).post(multerOptions.single("file"), uploadFile);

router.route("/multi").post(multerOptions.array("files"), multipleUpload);

router.put("/restore/:id", recoverFile);
router.delete("/permanently/:id", permanentlyDeleteFile);

router.route("/:id").delete(deleteFile).get(getOne);

module.exports = router;
