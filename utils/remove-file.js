const fs = require("fs");
const path = require("path");
const { promisify } = require("util");
const unlinkAsync = promisify(fs.unlink);

const removeFile = async (file) => {
  if (!file) return;

  try {
    await unlinkAsync(file);
    console.log("Successfully deleted", file);
  } catch (err) {
    console.error(`Failed to delete file: ${file}`, err);
  }
};
module.exports = { removeFile };
