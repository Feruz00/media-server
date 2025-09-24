const path = require("path");
const fs = require("fs");
const ffmpeg = require("fluent-ffmpeg");

function fileCreate(url) {
  if (!fs.existsSync(url)) {
    fs.mkdirSync(url);
  }
}
const folderToCreate = (i) => {
  let uploadDirectory = "./uploads";
  const year = new Date().getFullYear(),
    month = new Date().getMonth(),
    day = new Date().getDate();
  fileCreate(`${uploadDirectory}`);
  fileCreate(`${uploadDirectory}/${i}`);
  fileCreate(`${uploadDirectory}/${i}/${year}`);
  fileCreate(`${uploadDirectory}/${i}/${year}/${month}`);
  fileCreate(`${uploadDirectory}/${i}/${year}/${month}/${day}`);
  return `${uploadDirectory}/${i}/${year}/${month}/${day}`;
};
const generateThumbnail = async (videoPath, fileName) => {
  const fullPath = path.join(videoPath);

  const relativeBaseDir = folderToCreate("screens");

  const filename = `screen-${fileName}-${Date.now()}`;
  const screenPath = path.join(relativeBaseDir, `${filename}.jpg`);
  const smallScreenPath = path.join(relativeBaseDir, `${filename}_small.jpg`);

  try {
    await new Promise((resolve, reject) => {
      ffmpeg(fullPath)
        .output(screenPath)
        .frames(1)
        .on("end", resolve)
        .on("error", reject)
        .run();
    });

    await new Promise((resolve, reject) => {
      ffmpeg(fullPath)
        .output(smallScreenPath)
        .videoFilter("scale=20:-1")
        .frames(1)
        .on("end", resolve)
        .on("error", reject)
        .run();
    });

    return {
      screen: screenPath,
      small_screen: smallScreenPath,
    };
  } catch (error) {
    return null;
  }
};

module.exports = generateThumbnail;
