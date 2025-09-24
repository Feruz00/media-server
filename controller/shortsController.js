const { Op } = require("sequelize");
const AppError = require("../errors/app-error");
const {
  Department,
  Courses,
  Media,
  Thumbnails,
  Videos,
  Users,
  Pictures,
  Views,
  Like,
  Comments,
} = require("../models");
const { catchAsync } = require("../utils/catchAsync");
const { queryHelper } = require("../utils/query-helper");

exports.getFirstShort = catchAsync(async (req, res, next) => {
  const { userId, courseId } = req.body;
  let where = {};

  if (userId) where.userId = parseInt(userId);
  if (courseId) where.courseId = parseInt(courseId);

  const data = await Media.findOne({
    where: {
      type: "shorts",
      ...where, // Apply filters
    },
    order: [["id", "DESC"]],
    attributes: ["id"],
  });

  // Check if data exists
  if (!data) {
    return res.status(404).json({ message: "No record found" });
  }

  return res.json({ data: data.id });
});

exports.getShorts = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const mediaId = parseInt(id);

  const { userId, courseId } = req.query;
  let where = {};

  if (userId) where.userId = parseInt(userId);
  if (courseId) where.courseId = parseInt(courseId);

  const currentReel = await Media.findOne({
    where: { id: mediaId, type: "shorts", ...where },
    attributes: ["id", "name", "createdAt"],
    include: [
      {
        model: Users,
        as: "user",
        attributes: ["id", "fullName"],
        include: {
          model: Pictures,
          as: "picture",
          attributes: ["path", "small_path"],
        },
      },
      {
        model: Videos,
        as: "video",
        attributes: ["id"],
      },
    ],
  });

  if (!currentReel) {
    return next(new AppError("Short not found!", 404));
  }

  const result = currentReel.toJSON();

  const [commentCount, likeCount] = await Promise.all([
    Comments.count({ where: { mediaId } }),
    Like.count({ where: { media_id: mediaId } }),
  ]);

  result.commentCount = commentCount;
  result.likeCount = likeCount;

  if (req.user) {
    const userLike = await Like.findOne({
      where: { user_id: req.user.id, media_id: mediaId },
      attributes: ["type"],
    });
    if (userLike) {
      result.liked = userLike ? userLike.type === "like" : false;
    }
  }

  const prevShort = await Media.findOne({
    where: { ...where, type: "shorts", id: { [Op.lt]: mediaId } }, // Find previous
    attributes: ["id"],
    order: [["id", "DESC"]],
    limit: 1,
  });

  const nextShort = await Media.findOne({
    where: { ...where, type: "shorts", id: { [Op.gt]: mediaId } }, // Find next
    attributes: ["id"],
    order: [["id", "ASC"]],
    limit: 1,
  });

  return res.json({
    data: result,
    nextOrPrev: [prevShort, nextShort].filter(Boolean), // Correct order
  });
});
