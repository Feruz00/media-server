const ffmpeg = require("fluent-ffmpeg");
require("dotenv").config(); // Load environment variables

// Use environment variables for FFmpeg paths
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
exports.getDuration = async ({ mediaUrl }) => {
  try {
    const duration = await new Promise((resolve, reject) => {
      ffmpeg.ffprobe(mediaUrl, (err, metadata) => {
        if (err) return reject(err);
        resolve(metadata.format.duration); // Duration in seconds
      });
    });

    return duration;
  } catch (error) {
    return null;
  }
};
