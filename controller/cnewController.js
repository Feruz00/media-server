const { catchAsync } = require("../utils/catchAsync");
const {
  Media,

  Users,
  Pictures,
  Thumbnails,
  Videos,
  Like,
  Views,
} = require("../models");
const { queryHelper } = require("../utils/query-helper");
const AppError = require("../errors/app-error");

const getCNews = catchAsync(async (req, res, next) => {
  const options = queryHelper({
    query: req.query,
    filteredColumns: [],
  });
  options.where.type = "cnews";
  const { rows, count } = await Media.findAndCountAll(options);
  const ids = await rows.map((row) => row.id);

  const include = [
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
      model: Thumbnails,
      as: "thumbnail",
      attributes: ["path", "small_path", "id"],
    },
  ];

  include.push({
    model: Videos,
    as: "video",
    attributes: req.user ? ["id", "duration"] : ["duration"],
    include: req.user
      ? [
          {
            model: Views,
            as: "views",
            attributes: ["watchedDuration"],
            where: { userId: req.user.id },
            required: false,
          },
        ]
      : [],
  });

  const data = await Media.findAll({
    where: { id: ids },
    include,
  });
  const processedData = data.map((media) => {
    const video = media.video;
    if (!video) return media;

    const duration = video.duration || 0;
    const watchedDuration = video.views?.[0]?.watchedDuration || 0;
    const watchProgress = duration
      ? Math.floor((watchedDuration / duration) * 100)
      : 0;

    return {
      ...media.toJSON(),
      video: {
        ...video.toJSON(),
        watchProgress, // Add progress percentage
      },
    };
  });

  return res.json({
    data: processedData,
    count,
  });
});

const getCNew = catchAsync(async (req, res, next) => {
  const data = await Media.findOne({
    where: { id: req.params.id, type: "cnews" },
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
  if (!data) return next(new AppError("Data not found!", 404));
  const likeCount = await Like.count({
    where: { media_id: req.params.id, type: "like" },
  });
  const dislikeCount = await Like.count({
    where: { media_id: req.params.id, type: "dislike" },
  });
  const like = await Like.findOne({ where: { user_id: req.user.id } });

  const result = await data.toJSON();
  result.likes = likeCount;
  result.dislikes = dislikeCount;

  if (like) {
    result.liked = like.type === "like";
  }

  return res.json({ data: result });
});

module.exports = { getCNews, getCNew };
