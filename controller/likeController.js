const { Like } = require("../models");
const { catchAsync } = require("../utils/catchAsync");

const likeMedia = catchAsync(async (req, res, next) => {
  const { mediaId } = req.params;
  const userId = req.user.id;

  const existingLike = await Like.findOne({
    where: { userId: userId, mediaId: mediaId },
  });

  if (existingLike) {
    if (existingLike.type === "like") {
      await existingLike.destroy();
      return res.json({ message: "Like removed" });
    } else {
      await existingLike.update({ type: "like" });
      return res.json({ message: "Updated to Like" });
    }
  }

  await Like.create({ userId: userId, mediaId: mediaId, type: "like" });
  res.json({ message: "Liked successfully" });
});

const dislikeMedia = catchAsync(async (req, res, next) => {
  const { mediaId } = req.params;
  const userId = req.user.id;

  const existingLike = await Like.findOne({
    where: { userId: userId, mediaId: mediaId },
  });

  if (existingLike) {
    if (existingLike.type === "dislike") {
      await existingLike.destroy();
      return res.json({ message: "Dislike removed" });
    } else {
      await existingLike.update({ type: "dislike" });
      return res.json({ message: "Updated to Dislike" });
    }
  }

  await Like.create({ userId: userId, mediaId: mediaId, type: "dislike" });
  res.json({ message: "Disliked successfully" });
});

const getLikes = catchAsync(async (req, res, next) => {
  const { mediaId } = req.params;

  const likes = await Like.count({
    where: { mediaId: mediaId, type: "like" },
  });
  const dislikes = await Like.count({
    where: { mediaId: mediaId, type: "dislike" },
  });

  res.json({ likes, dislikes });
});

module.exports = { getLikes, dislikeMedia, likeMedia };
