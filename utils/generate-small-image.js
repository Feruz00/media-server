const path = require("path");
const fs = require("fs");
const ffmpeg = require("fluent-ffmpeg");

const generateSmallImage = async (imagePath) => {
  try {
    if (!imagePath) return null;

    // Define small image path with "-small" suffix
    const ext = path.extname(imagePath); // Get file extension (.jpg, .png, etc.)
    const smallImagePath = path.join(
      path.dirname(imagePath),
      path.basename(imagePath, ext) + "-small" + ext
    );

    // Check if small image already exists
    if (fs.existsSync(smallImagePath)) {
      return smallImagePath; // Return existing small image path
    }

    // Generate small image using FFmpeg
    await new Promise((resolve, reject) => {
      ffmpeg(imagePath)
        .output(smallImagePath)
        .videoFilter("scale=20:-1") // Resize to 20px width, keeping aspect ratio
        .on("end", resolve)
        .on("error", reject)
        .run();
    });

    return smallImagePath; // Return new small image path
  } catch (error) {
    console.error("Error generating small image:", error);
    return null; // Return null if an error occurs
  }
};

module.exports = { generateSmallImage };
