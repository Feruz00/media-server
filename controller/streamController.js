const fs = require("fs");
const path = require("path");
const { Media, Files, Views } = require("../models"); // Adjust to your models location
const MAX_CHUNK_SIZE = 1024 * 1024;
const AppError = require("../errors/app-error");
const { catchAsync } = require("../utils/catchAsync");

const streamController = catchAsync(async (req, res, next) => {
  const file = await Files.findOne({ where: { id: req.params.id } });
  // const files = await Files.findAll({ where: { mediaId: req.params.id } });

  console.log("Stream Controller - File Path:", file?.path);
  console.log("Stream Controller - Files Path:", file?.path);

  if (!file) return next(new AppError("File not found", 404));

  const absolutePath = file.path;
  if (!fs.existsSync(absolutePath)) {
    return res.status(404).json({ error: "File not found" });
  }

  try {
    const stat = fs.statSync(absolutePath);
    const fileSize = stat.size;
    const mimeType = "video/mp4";

    res.setHeader("Accept-Ranges", "bytes");
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      // const end = parts[1]
      //   ? Math.min(parseInt(parts[1], 10), fileSize - 1)
      //   : Math.min(start + MAX_CHUNK_SIZE - 1, fileSize - 1);

      let end = parts[1] ? parseInt(parts[1], 10) : start + MAX_CHUNK_SIZE - 1;

      // Ensure `end` is within bounds
      if (isNaN(end) || end < start || end >= fileSize) {
        end = Math.min(start + MAX_CHUNK_SIZE - 1, fileSize - 1);
      }
      const chunkSize = end - start + 1;

      const fileStream = fs.createReadStream(absolutePath, {
        start,
        end,
        highWaterMark: MAX_CHUNK_SIZE, // Buffer for faster streaming
      });

      res.writeHead(206, {
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": chunkSize,
        "Content-Type": mimeType,
      });

      fileStream.pipe(res);
    } else {
      res.writeHead(200, {
        "Content-Length": fileSize,
        "Content-Type": mimeType,
      });

      fs.createReadStream(absolutePath, { highWaterMark: MAX_CHUNK_SIZE }).pipe(
        res
      );
    }
  } catch (error) {
    console.error("Streaming error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

const updateWatchProgress = catchAsync(async (req, res, next) => {
  if (!req.user) {
    return res.json({ message: "Watch progress updated" });
  }

  console.log(req.body);
  const { videoId: mediaId, watchedDuration } = req.body;

  if (!mediaId || watchedDuration === undefined) {
    return next(new AppError("Invalid data", 400));
  }

  const video = await Media.findByPk(mediaId);
  if (!video) return next(new AppError("Video not found", 404));

  let view = await Views.findOne({
    where: { userId: req.user.id, mediaId: mediaId },
  });

  if (!view) {
    view = await Views.create({
      userId: req.user.id,
      mediaId: mediaId,
      watchedDuration,
      totalDuration: video.duration,
    });
  } else {
    view.watchedDuration = Math.max(view.watchedDuration, watchedDuration);
    await view.save();
  }

  res.json({ message: "Watch progress updated" });
});

module.exports = { streamController, updateWatchProgress };
