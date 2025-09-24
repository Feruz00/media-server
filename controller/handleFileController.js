const { catchAsync } = require("../utils/catchAsync");

const fs = require("fs");
const path = require("path");

const AppError = require("../utils/appError");
const ffmpeg = require("fluent-ffmpeg");

const FFmpegPath =
  process.env.PLATFORM === "windows"
    ? "C:/ffmpeg/bin/ffmpeg.exe"
    : "/usr/bin/ffmpeg";
const FFprobePath =
  process.env.PLATFORM === "windows"
    ? "C:/ffmpeg/bin/ffprobe.exe"
    : "/usr/bin/ffprobe";

ffmpeg.setFfmpegPath(FFmpegPath);
ffmpeg.setFfprobePath(FFprobePath);

const uploadFile = (Model) =>
  catchAsync(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { size, mimetype, path: filePath } = req.file;

    const encodedFilename = Buffer.from(req.file.originalname, "latin1")
      .toString("utf8")
      .split(" ")
      .join("_");

    let smallImagePath = null;
    let duration = 0;
    if (mimetype.startsWith("image/")) {
      const ext = path.extname(filePath);
      const smallFileName = path.basename(filePath, ext) + "-small" + ext;
      smallImagePath = path.join(path.dirname(filePath), smallFileName);

      try {
        await new Promise((resolve, reject) => {
          ffmpeg(filePath)
            .output(smallImagePath)
            .videoFilter("scale=20:-1")
            .on("end", resolve)
            .on("error", (err) => {
              console.error("Error resizing image:", err);
              reject(err);
            })
            .run();
        });
      } catch (error) {
        fs.unlinkSync(filePath);
        return res.status(500).json({ error: "Error processing image" });
      }
    } else if (mimetype.startsWith("video/")) {
      try {
        duration = await new Promise((resolve, reject) => {
          ffmpeg.ffprobe(filePath, (err, metadata) => {
            if (err) return reject(err);
            resolve(metadata.format.duration); // Duration in seconds
          });
        });
      } catch (error) {
        return res.status(400).json({
          message: "Error getting media duration",
          error: error.message,
        });
      }
    }
    const file = await Model.create({
      originalName: encodedFilename,
      size,
      mimetype,
      path: filePath,
      small_path: smallImagePath,
      duration,
    });

    res.json(file);
  });

const deleteFile = (Model) =>
  catchAsync(async (req, res, next) => {
    const file = await Model.findByPk(req.params.id);

    if (!file) {
      return next(new AppError("File not found", 404));
    }

    // Soft delete
    await file.destroy({ user: req.user });

    return res.json({
      status: "success",
      message: "File deleted successfully",
    });
  });

const recoverFile = (Model) =>
  catchAsync(async (req, res, next) => {
    const file = await Model.findByPk(req.params.id, { paranoid: false });

    if (!file) {
      return next(new AppError("File not found", 404));
    }

    await file.restore();

    res.json({
      status: "success",
      message: "File recovered successfully",
      file,
    });
  });
const permanentlyDeleteFile = (Model) =>
  catchAsync(async (req, res, next) => {
    const file = await Model.findByPk(req.params.id, { paranoid: false });

    if (!file) {
      return next(new AppError("File not found", 404));
    }

    await removeFile(file.path);
    if (file.small_path !== file.path) {
      await removeFile(file.small_path);
    }

    // Destroy file record
    await file.destroy({ force: true });

    return res.json({ status: "success", message: "File permanently deleted" });
  });

const removeFile = async (file) => {
  if (!file) return; // Skip if no path

  const absolutePath = file;

  fs.unlink(absolutePath, (err) => {
    if (err) {
      console.error(`Failed to delete file: ${absolutePath}`, err);
    } else {
      console.log("Successfully deleted", absolutePath);
    }
  });
};
module.exports = {
  uploadFile,
  deleteFile,

  recoverFile,
  permanentlyDeleteFile,
};
