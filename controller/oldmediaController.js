const { Op, literal, fn, col, where } = require("sequelize");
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
} = require("../models");
const { catchAsync } = require("../utils/catchAsync");
const { queryHelper } = require("../utils/query-helper");
const fs = require("fs");

const createMedia = catchAsync(async (req, res, next) => {
  const { videoId, thumbnailId } = req.body;

  const video = await Videos.findByPk(videoId);
  const thumbnail = await Thumbnails.findByPk(thumbnailId);

  if (!video || !thumbnail)
    return res.status(400).json({
      message: "Initially must be upload video or thumbnail",
    });

  const data = await Media.create(
    { ...req.body, userId: req.user.id },
    { user: req.user }
  );
  await data.setThumbnail(thumbnail);
  await data.setVideo(video);

  return res.json({ data });
});
const deleteMedia = catchAsync(async (req, res, next) => {
  const data = await Media.findByPk(req.params.id);
  if (!data) {
    return next(new AppError("Media not found!", 404));
  }

  await data.destroy({ user: req.user });
  return res.status(204).json({});
});
const updateMedia = catchAsync(async (req, res, next) => {
  const { videoId, thumbnailId } = req.body;

  const video = await Videos.findByPk(videoId);
  const thumbnail = await Thumbnails.findByPk(thumbnailId);

  const data = await Media.findByPk(req.params.id);

  if (!data) {
    return next(new AppError("Media not found!", 404));
  }
  await data.update(req.body, { user: req.user });
  if (thumbnail) await data.setThumbnail(thumbnail);
  if (video) await data.setVideo(video);

  return res.json({ data });
});

const getMedia = catchAsync(async (req, res, next) => {
  const data = await Media.findByPk(req.params.id, {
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
      {
        model: Thumbnails,
        as: "thumbnail",
        attributes: ["path", "small_path", "id"],
      },
    ],
  });
  if (!data) {
    return next(new AppError("Media not found!", 404));
  }

  return res.json({ data: data });
});
const getMedias = catchAsync(async (req, res, next) => {
  const { courseId, ...other } = req.query;
  const options = queryHelper({
    query: other,
    filteredColumns: ["userId", "type"],
  });

  if (req.job === "teacher") {
    options.where.userId = req.user.id;
  } else {
    const requestedDepartments = req.departments;
    if (requestedDepartments.length > 0) {
      const courses = await Courses.findAll({
        where: {
          departmentId: {
            [Op.in]: requestedDepartments,
          },
        },
      });

      let allowedCourses = courses.map((row) => row.id);
      const filteredByClient = courseId?.trim()?.split(",").map(Number) || [];
      if (filteredByClient.length > 0) {
        allowedCourses = allowedCourses.filter((depId) =>
          filteredByClient.includes(depId)
        );
      }

      if (allowedCourses.length > 0) {
        options.where.courseId = {
          [Op.in]: allowedCourses,
        };
      }
    }
  }

  const { count, rows } = await Media.findAndCountAll(options);
  const ids = rows.map((row) => row.id);

  const data = await Media.findAll({
    where: {
      id: ids,
    },

    order: options.order,
    include: [
      {
        model: Courses,
        as: "course",
        attributes: ["name"],
      },
      {
        model: Videos,
        as: "video",
        attributes: ["id", "duration"],
      },
      {
        model: Thumbnails,
        as: "thumbnail",
        attributes: ["path", "small_path", "id"],
      },
      {
        model: Users,
        as: "user",
        attributes: ["fullName"],
      },
    ],
  });
  return res.json({
    data,
    count,
  });
});
const restoreMedia = catchAsync(async (req, res, next) => {
  const data = await Media.findOne({
    where: { id: req.params.id },
    paranoid: false,
  });
  if (!data) {
    return next(new AppError("Media not found!", 404));
  }
  await data.restore();
  return res.json({
    data,
  });
});
const permanentlyDeleteMedia = catchAsync(async (req, res, next) => {
  const data = await Media.findOne({
    where: { id: req.params.id },
    paranoid: false,
    include: [
      {
        model: Videos,
        as: "video",
        attributes: ["path"],
      },
      {
        model: Thumbnails,
        as: "thumbnail",
        attributes: ["path", "small_path"],
      },
    ],
  });
  if (!data) {
    return next(new AppError("Media not found!", 404));
  }
  await removeFile(data.video.path);
  await removeFile(data.thumbnail.path);

  if (data.thumbnail.small_path !== data.thumbnail.path) {
    await removeFile(data.thumbnail.small_path);
  }

  await data.destroy({ force: true });

  return res.status(204).json({});
});
const removeFile = async (file) => {
  if (!file) return;

  const absolutePath = file;

  fs.unlink(absolutePath, (err) => {
    if (err) {
      console.error(`Failed to delete file: ${absolutePath}`, err);
    } else {
      console.log("Successfully deleted", absolutePath);
    }
  });
};

const getClientMedia = catchAsync(async (req, res, next) => {
  const { type } = req.query; // "course", "news", "shorts", "cnews"
  const where = {
    id: req.params.id,
  };
  if (type) where.type = type;
  const data = await Media.findOne({
    where,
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

  // If no media found, return error
  if (!data) return next(new AppError("Data not found!", 404));

  // Count likes and dislikes
  const likeCount = await Like.count({
    where: { media_id: req.params.id, type: "like" },
  });
  const dislikeCount = await Like.count({
    where: { media_id: req.params.id, type: "dislike" },
  });

  // Convert Sequelize instance to JSON
  const result = data.toJSON();

  // Assign like and dislike counts
  result.likes = likeCount;
  result.dislikes = dislikeCount;

  // Check if user is authenticated before querying likes
  if (req.user) {
    const like = await Like.findOne({
      where: { media_id: req.params.id, user_id: req.user.id },
    });

    // Assign liked status only if like exists
    result.liked = like ? like.type === "like" : null;
  } else {
    result.liked = null; // User not logged in, no like status
  }

  // Return final response
  return res.json({ data: result });
});

// Get a single course with its videos
const getRelatedMedia = catchAsync(async (req, res, next) => {
  const { type, courseId, userId, notId, ...others } = req.query;
  const options = queryHelper({
    query: others,
    filteredColumns: [],
  });

  if (type) options.where.type = type;
  if (courseId) options.where.courseId = parseInt(courseId);
  if (userId) options.where.userId = parseInt(userId);
  if (notId) options.where.id = { [Op.ne]: parseInt(notId) };

  //   console.log(options);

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
const searchMedias = catchAsync(async (req, res, next) => {
  const { query, page = 1, limit = 10 } = req.query;

  if (!query) {
    return res.status(400).json({ message: "Search query is required" });
  }

  const whereCondition = {
    [Op.or]: [
      { name: { [Op.like]: `%${query}%` } },
      { description: { [Op.like]: `%${query}%` } },
      literal(`JSON_SEARCH(tags, 'one', '${query}') IS NOT NULL`),
    ],
  };

  const offset = (parseInt(page) - 1) * parseInt(limit);

  const { rows, count } = await Media.findAndCountAll({
    where: whereCondition,
    limit: parseInt(limit),
    offset,
    order: [["createdAt", "DESC"]],
  });
  const data = await Media.findAll({
    where: {
      id: rows.map((row) => row.id),
    },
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
        model: Thumbnails,
        as: "thumbnail",
        attributes: ["path", "small_path", "id"],
      },
    ],
  });
  return res.json({ data: data, count });
});

module.exports = {
  createMedia,
  deleteMedia,
  updateMedia,
  getMedia,
  getMedias,
  restoreMedia,
  permanentlyDeleteMedia,

  searchMedias,
  getRelatedMedia,
  getClientMedia
};
