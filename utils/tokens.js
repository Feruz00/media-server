const crypto = require("crypto");

const createPasswordToken = () => {
  // const magicCode = "123456";

  const magicCode = Math.floor(100000 + Math.random() * 900000).toString();

  const resetToken = crypto
    .createHash("sha256")
    .update(magicCode)
    .digest("hex");

  // Set expiration to 15 minutes from now
  const resetExpires = Date.now() + 15 * 60 * 1000;

  return { magicCode, resetToken, resetExpires };
};

const generateToken = (magicCode) => {
  // Hash the provided magicCode for comparison
  return crypto.createHash("sha256").update(magicCode.toString()).digest("hex");
};

module.exports = { createPasswordToken, generateToken };
