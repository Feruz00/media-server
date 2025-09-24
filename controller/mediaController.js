// controllers/courseMediaController.js
const { catchAsync } = require("../utils/catchAsync");
const {
  Media,
  Courses,
  Teachers,
  Files,
  Category,
  SubCategory,
  Like,
  Views,
  Comments,
} = require("../models");
const AppError = require("../errors/app-error");
const { Op } = require("sequelize");
const { getDuration } = require("../utils/duration");
const generateThumbnail = require("../utils/generate-thumbnail");
const { removeFile } = require("../utils/remove-file");

exports.createMedia = catchAsync(async (req, res, next) => {
  const {
    title,
    description,
    tags,
    teacherId,
    courseId,
    categoryId,
    subcategoryId,
    fileId,
    type,
  } = req.body;

  // 1. Validation
  if (!title || title.trim().length < 3) {
    return next(new AppError("Title must be at least 3 characters", 400));
  }

  if (!fileId) {
    return next(new AppError("File ID is required", 400));
  }

  if (!type || !["short", "video"].includes(type)) {
    return next(new AppError("Invalid media type", 400));
  }

  const file = await Files.findByPk(fileId);
  if (!file) return next(new AppError("File not found", 400));

  const duration = await getDuration({ mediaUrl: file.path });
  if (!duration) return next(new AppError("Cannot get media duration", 400));

  if (!file.screen) {
    const data = await generateThumbnail(file.path, file.originalName);
    if (!data) return next(new AppError("Thumbnail generation failed", 400));
    file.screen = data.screen;
    file.screen_small = data.small_screen;
    await file.save();
  }

  const media = await Media.create({
    title: title.trim(),
    description: description?.trim() || null,
    tags: Array.isArray(tags) ? tags : null,
    teacherId: teacherId || null,
    courseId: courseId || null,
    categoryId: categoryId || null,
    subcategoryId: subcategoryId || null,
    duration,
    type,
  });

  await media.setFile(file);

  res.status(201).json({
    status: "success",
    data: media,
  });
});

exports.updateMedia = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const {
    title,
    description,
    tags,
    teacherId,
    courseId,
    categoryId,
    subcategoryId,
    fileId,
    type,
  } = req.body;

  // 1. Find existing media with file
  const media = await Media.findByPk(id, {
    include: { model: Files, as: "file" },
  });

  if (!media) {
    return next(new AppError("Media not found", 404));
  }

  // 2. Validate inputs
  if (title && title.trim().length < 3) {
    return next(new AppError("Title must be at least 3 characters", 400));
  }

  if (type && !["short", "video"].includes(type)) {
    return next(new AppError("Invalid media type", 400));
  }

  const file = await Files.findByPk(fileId);
  if (!file) return next(new AppError("File not found", 400));

  const duration = await getDuration({ mediaUrl: file.path });
  if (!duration) return next(new AppError("Cannot get media duration", 400));

  if (!file.screen) {
    const data = await generateThumbnail(file.path, file.originalName);
    if (!data) return next(new AppError("Thumbnail generation failed", 400));
    file.screen = data.screen;
    file.screen_small = data.small_screen;
    await file.save();
  }
  media.duration = duration;

  media.title = title?.trim() ?? media.title;
  media.description = description?.trim() ?? media.description;
  media.tags = Array.isArray(tags) ? tags : media.tags;
  media.teacherId = teacherId ?? media.teacherId;
  media.courseId = courseId ?? null;
  media.categoryId = categoryId ?? null;
  media.subcategoryId = subcategoryId ?? null;
  media.type = type ?? media.type;

  await media.save();
  await media.setFile(file);
  res.status(200).json({
    status: "success",
    data: media,
  });
});

exports.getMedia = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return next(new AppError("Invalid media ID", 400));
  }

  const media = await Media.findByPk(id, {
    include: [
      {
        model: Teachers,
        as: "teacher",
        attributes: ["id", "fullName", "jobName", "year"],
        required: false,
      },
      {
        model: Courses,
        as: "course",
        attributes: ["id", "name", "description"],
        required: false,
      },
      {
        model: Files,
        as: "file",
        attributes: [
          "id",
          "path",
          "small_path",
          "screen",
          "screen_small",
          "originalName",
          "size",
          "mimetype",
        ],
      },
      {
        model: Category, // If you have `Category` model registered
        as: "category",
        attributes: ["id", "title"],
        required: false, // Important: allow null category
      },
      {
        model: SubCategory, // If you have `Subcategory` model registered
        as: "subcategory",
        attributes: ["id", "title", "categoryId"],
        required: false,
      },
    ],
  });

  if (!media) {
    return next(new AppError("Media not found", 404));
  }
  const likeCount = await Like.count({
    where: { mediaId: id, type: "like" },
  });
  const dislikeCount = await Like.count({
    where: { mediaId: id, type: "dislike" },
  });
  const result = await media.toJSON();

  result.likes = likeCount;
  result.dislikes = dislikeCount;
  if (req.user) {
    const like = await Like.findOne({
      where: { userId: req.user.id, mediaId: id },
    });

    if (like) {
      result.liked = like.type === "like";
    } else {
      result.like = null;
    }
  } else {
    result.liked = null;
  }
  res.status(200).json({
    status: "success",
    data: result,
  });
});

exports.deleteMedia = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const media = await Media.findByPk(id);
  if (!media) return next(new AppError("Media not found", 404));
  await media.destroy();
  res.status(204).json({ status: "success", data: null });
});

exports.deleteMedias = catchAsync(async (req, res, next) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || !ids.length)
    return next(new AppError("Invalid IDs array", 400));

  const count = await Media.destroy({ where: { id: { [Op.in]: ids } } });

  res
    .status(200)
    .json({ status: "success", message: `${count} media entries deleted` });
});

exports.restoreMedia = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const media = await Media.findByPk(id, { paranoid: false });
  if (!media) return next(new AppError("Media not found", 404));
  if (!media.deletedAt) return next(new AppError("Media is not deleted", 400));
  await media.restore();
  res.status(200).json({ status: "success", data: { media } });
});

exports.permanentlyDeleteMedia = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const media = await Media.findByPk(id, {
    include: [{ model: Files, as: "file" }],
    paranoid: false,
  });

  if (!media) return next(new AppError("Media not found", 404));

  const file = media.file;

  if (file) {
    await removeFile(file.path);
    await removeFile(file.screen);
    await removeFile(file.screen_small);

    await file.destroy({ force: true });
  }

  // Delete media from DB
  await media.destroy({ force: true });

  res.status(204).json({ status: "success", data: null });
});

exports.permanentlyDeleteMedias = catchAsync(async (req, res, next) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || !ids.length)
    return next(new AppError("Invalid IDs array", 400));

  const medias = await Media.findAll({
    where: { id: { [Op.in]: ids } },
    include: [{ model: Files, as: "file" }],
    paranoid: false,
  });

  for (const media of medias) {
    const file = media.file;
    if (file) {
      await removeFile(file.path);
      await removeFile(file.screen);
      await removeFile(file.screen_small);
      await file.destroy({ force: true });
    }
    await media.destroy({ force: true });
  }

  res.status(200).json({
    status: "success",
    message: `${medias.length} media entries permanently deleted`,
  });
});

// ahli kurslardaky
exports.getAllCourseMedia = catchAsync(async (req, res, next) => {
  const { page, limit, sort, order, title, courseIds, teacherIds, maxId } =
    req.query;

  const queryOptions = {
    where: { type: "video" },
    order: [["id", "desc"]],
  };

  if (title) {
    queryOptions.where.title = { [Op.like]: `%${title}%` };
  }

  if (maxId) {
    queryOptions.where.id = {
      [Op.lt]: maxId,
    };
  }

  if (
    courseIds &&
    courseIds.split(",").map(Number).filter(Boolean).length > 0
  ) {
    queryOptions.where.courseId = {
      [Op.in]: courseIds.split(",").map(Number).filter(Boolean),
    };
  } else {
    queryOptions.where.courseId = {
      [Op.ne]: null,
    };
  }

  if (
    teacherIds &&
    teacherIds.split(",").map(Number).filter(Boolean).length > 0
  ) {
    queryOptions.where.teacherId = {
      [Op.in]: teacherIds.split(",").map(Number).filter(Boolean),
    };
  } else {
    queryOptions.where.teacherId = {
      [Op.ne]: null,
    };
  }

  if (sort && order) {
    queryOptions.order = [[sort, order]];
  }

  if (page && limit) {
    const p = parseInt(page);
    const l = parseInt(limit);
    queryOptions.offset = (p - 1) * l;
    queryOptions.limit = l;
  }

  const { count, rows } = await Media.findAndCountAll(queryOptions);

  const data = await Media.findAll({
    where: { id: rows.map((row) => row.id) },
    include: [
      {
        model: Teachers,
        as: "teacher",
        attributes: ["id", "fullName", "jobName", "year"],
      },
      {
        model: Courses,
        as: "course",
        attributes: ["id", "name", "description"],
      },
      {
        model: Files,
        as: "file",
        attributes: [
          "id",
          "path",
          "small_path",
          "screen",
          "screen_small",
          "originalName",
          "size",
          "mimetype",
        ],
      },
    ],
    order: queryOptions.order,
  });

  res.status(200).json({
    status: "success",
    data: data,
    count,
  });
});

// bir kursdaky
exports.getCourseMedias = catchAsync(async (req, res, next) => {
  const { courseId } = req.params;
  const { page, limit, sort, order, title } = req.query;

  const queryOptions = {
    where: { type: "video" },
    order: [["id", "desc"]],
  };

  if (title) {
    queryOptions.where.title = { [Op.like]: `%${title}%` };
  }
  queryOptions.where.courseId = courseId;

  if (sort && order) {
    queryOptions.order = [[sort, order]];
  }

  if (page && limit) {
    const p = parseInt(page);
    const l = parseInt(limit);
    queryOptions.offset = (p - 1) * l;
    queryOptions.limit = l;
  }

  const { count, rows } = await Media.findAndCountAll(queryOptions);
  const data = await Media.findAll({
    where: {
      id: rows.map((row) => row.id),
    },
    order: queryOptions.order,
    include: [
      {
        model: Teachers,
        as: "teacher",
        attributes: ["id", "fullName", "jobName", "year"],
        include: [
          {
            model: Files,
            as: "image",
            attributes: [
              "id",
              "path",
              "small_path",
              "screen",
              "screen_small",
              "originalName",
              "size",
              "mimetype",
            ],
          },
        ],
      },
      {
        model: Courses,
        as: "course",
        attributes: ["id", "name", "description"],
      },
      {
        model: Files,
        as: "file",
        attributes: [
          "id",
          "path",
          "small_path",
          "screen",
          "screen_small",
          "originalName",
          "size",
          "mimetype",
        ],
      },
      req.user && {
        model: Views,
        as: "views",
        attributes: ["watchedDuration"],
        where: { userId: req.user.id },
        required: false,
      },
    ].filter(Boolean),
  });

  const processedData = await Promise.all(
    data.map((row) => {
      const media = row.toJSON();
      const views = media.views;
      const duration = media.duration || 0;
      const watchedDuration = views?.[0]?.watchedDuration || 0;
      const watchProgress = duration
        ? Math.floor((watchedDuration / duration) * 100)
        : 0;

      return {
        ...media,
        watchProgress,
      };
    })
  );
  res.status(200).json({ status: "success", count, data: processedData });
});

// ahli categorylar
exports.getAllCategoryMedias = catchAsync(async (req, res, next) => {
  const {
    page,
    limit,
    sort,
    order,
    title,
    categoryIds,
    subcategoryIds,
    maxId,
  } = req.query;

  const queryOptions = {
    where: { type: "video" },
    order: [["id", "desc"]],
  };

  if (title) {
    queryOptions.where.title = { [Op.like]: `%${title}%` };
  }

  queryOptions.where[Op.and] = [];
  queryOptions.where[Op.and].push({ categoryId: { [Op.ne]: null } });
  queryOptions.where[Op.and].push({ subcategoryId: { [Op.ne]: null } });

  if (categoryIds) {
    queryOptions.where[Op.and].push({
      categoryId: {
        [Op.in]: categoryIds.split(",").map(Number).filter(Boolean),
      },
    });
  }

  if (subcategoryIds) {
    queryOptions.where[Op.and].push({
      subcategoryId: {
        [Op.in]: subcategoryIds.split(",").map(Number).filter(Boolean),
      },
    });
  }
  if (maxId) {
    queryOptions.where.id = {
      [Op.lt]: maxId,
    };
  }
  if (sort && order) {
    queryOptions.order = [[sort, order]];
  }

  if (page && limit) {
    const p = parseInt(page);
    const l = parseInt(limit);
    queryOptions.offset = (p - 1) * l;
    queryOptions.limit = l;
  }

  const { count, rows } = await Media.findAndCountAll(queryOptions);

  const data = await Media.findAll({
    where: { id: rows.map((row) => row.id) },
    include: [
      {
        model: Category,
        as: "category",
        attributes: ["id", "title"],
      },
      {
        model: SubCategory,
        as: "subcategory",
        attributes: ["id", "title"],
      },
      {
        model: Files,
        as: "file",
        attributes: [
          "id",
          "path",
          "small_path",
          "screen",
          "screen_small",
          "originalName",
          "size",
          "mimetype",
        ],
      },
      req.user && {
        model: Views,
        as: "views",
        attributes: ["watchedDuration"],
        where: { userId: req.user.id },
        required: false,
      },
    ].filter(Boolean),
    order: queryOptions.order,
  });

  const processedData = await Promise.all(
    data.map((row) => {
      const media = row.toJSON();
      const views = media.views;
      const duration = media.duration || 0;
      const watchedDuration = views?.[0]?.watchedDuration || 0;
      const watchProgress = duration
        ? Math.floor((watchedDuration / duration) * 100)
        : 0;

      return {
        ...media,
        watchProgress,
      };
    })
  );
  res.status(200).json({ status: "success", count, data: processedData });
});
// bir categorydaky
exports.getCategoryMedias = catchAsync(async (req, res, next) => {
  const { categoryId } = req.params;
  const { page, limit, sort, order, title, subcategoryIds, maxId } = req.query;

  const queryOptions = {
    where: { type: "video" },
    order: [["id", "desc"]],
  };

  if (title) {
    queryOptions.where.title = { [Op.like]: `%${title}%` };
  }
  queryOptions.where.categoryId = categoryId;

  if (subcategoryIds) {
    queryOptions.where.subcategoryId = {
      [Op.in]: subcategoryIds.split(",").map(Number).filter(Boolean),
    };
  }
  if (sort && order) {
    queryOptions.order = [[sort, order]];
  }
  if (maxId) {
    queryOptions.where.id = {
      [Op.lt]: maxId,
    };
  }
  if (page && limit) {
    const p = parseInt(page);
    const l = parseInt(limit);
    queryOptions.offset = (p - 1) * l;
    queryOptions.limit = l;
  }

  const { count, rows } = await Media.findAndCountAll(queryOptions);
  const data = await Media.findAll({
    where: {
      id: rows.map((row) => row.id),
    },
    order: queryOptions.order,
    include: [
      {
        model: Category,
        as: "category",
        attributes: ["id", "title"],
      },
      {
        model: SubCategory,
        as: "subcategory",
        attributes: ["id", "title"],
      },
      {
        model: Files,
        as: "file",
        attributes: [
          "id",
          "path",
          "small_path",
          "screen",
          "screen_small",
          "originalName",
          "size",
          "mimetype",
        ],
      },
      req.user && {
        model: Views,
        as: "views",
        attributes: ["watchedDuration"],
        where: { userId: req.user.id },
        required: false,
      },
    ].filter(Boolean),
  });

  const processedData = await Promise.all(
    data.map((row) => {
      const media = row.toJSON();
      const views = media.views;
      const duration = media.duration || 0;
      const watchedDuration = views?.[0]?.watchedDuration || 0;
      const watchProgress = duration
        ? Math.floor((watchedDuration / duration) * 100)
        : 0;

      return {
        ...media,
        watchProgress,
      };
    })
  );
  res.status(200).json({ status: "success", count, data: processedData });
});
exports.getCategorySubCategoryMedias = catchAsync(async (req, res, next) => {
  const { categoryId, subcategoryId } = req.params;
  const { page, limit, sort, order, title } = req.query;

  const queryOptions = {
    where: { type: "video" },
    order: [["id", "desc"]],
  };

  if (title) {
    queryOptions.where.title = { [Op.like]: `%${title}%` };
  }
  queryOptions.where.categoryId = categoryId;
  queryOptions.where.subcategoryId = subcategoryId;
  if (sort && order) {
    queryOptions.order = [[sort, order]];
  }

  if (page && limit) {
    const p = parseInt(page);
    const l = parseInt(limit);
    queryOptions.offset = (p - 1) * l;
    queryOptions.limit = l;
  }

  const { count, rows } = await Media.findAndCountAll(queryOptions);
  const data = await Media.findAll({
    where: {
      id: rows.map((row) => row.id),
    },
    order: queryOptions.order,
    include: [
      {
        model: Category,
        as: "category",
        attributes: ["id", "title"],
      },
      {
        model: SubCategory,
        as: "subcategory",
        attributes: ["id", "title"],
      },
      {
        model: Files,
        as: "file",
        attributes: [
          "id",
          "path",
          "small_path",
          "screen",
          "screen_small",
          "originalName",
          "size",
          "mimetype",
        ],
      },
    ],
  });

  res.status(200).json({ status: "success", count, data });
});

exports.getShortsList = catchAsync(async (req, res, next) => {
  const { page, limit, sort, order, title } = req.query;

  const queryOptions = {
    where: { type: "short" },
    order: [["id", "desc"]],
  };

  if (title) {
    queryOptions.where.title = { [Op.like]: `%${title}%` };
  }

  if (sort && order) {
    queryOptions.order = [[sort, order]];
  }

  if (page && limit) {
    const p = parseInt(page);
    const l = parseInt(limit);
    queryOptions.offset = (p - 1) * l;
    queryOptions.limit = l;
  }

  const { count, rows } = await Media.findAndCountAll(queryOptions);

  const data = await Media.findAll({
    where: { id: rows.map((row) => row.id) },
    include: [
      {
        model: Files,
        as: "file",
        attributes: [
          "id",
          "path",
          "small_path",
          "screen",
          "screen_small",
          "originalName",
          "size",
          "mimetype",
        ],
      },
    ].filter(Boolean),
    order: queryOptions.order,
  });

  const processedData = await Promise.all(
    data.map((row) => {
      const media = row.toJSON();
      const views = media.views;
      const duration = media.duration || 0;
      const watchedDuration = views?.[0]?.watchedDuration || 0;
      const watchProgress = duration
        ? Math.floor((watchedDuration / duration) * 100)
        : 0;

      return {
        ...media,
        watchProgress,
      };
    })
  );
  res.status(200).json({ status: "success", count, data: processedData });
});

// ahli shortlar
exports.getShorts = catchAsync(async (req, res, next) => {
  const data = await Media.findOne({
    where: {
      type: "short",
    },
    order: [["id", "desc"]],
    attributes: ["id"],
  });

  if (!data) {
    return res.status(404).json({ message: "No record found" });
  }
  return res.json({ data: data.id });
});

exports.getShort = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const mediaId = parseInt(id);

  const currentReal = await Media.findOne({
    where: {
      id: mediaId,
    },
    include: [
      {
        model: Files,
        as: "file",
        attributes: [
          "id",
          "path",
          "small_path",
          "screen",
          "screen_small",
          "originalName",
          "size",
          "mimetype",
        ],
      },
    ],
    attributes: ["id", "title", "description", "duration", "createdAt"],
  });

  if (!currentReal) {
    return next(new AppError("Short not found!", 404));
  }

  const result = currentReal.toJSON();

  const [commentCount, likeCount] = await Promise.all([
    Comments.count({ where: { mediaId } }),
    Like.count({ where: { mediaId, type: "like" } }),
  ]);

  result.commentCount = commentCount;
  result.likeCount = likeCount;
  if (req.user) {
    const userLike = await Like.findOne({
      where: { userId: req.user.id, mediaId: mediaId },
      attributes: ["type"],
    });
    if (userLike) {
      result.liked = userLike ? userLike.type === "like" : false;
    } else {
      result.liked = null;
    }
  } else {
    result.liked = null;
  }

  const nextShort = await Media.findOne({
    where: {
      type: "short",
      id: { [Op.gt]: mediaId },
    },
    order: [["id", "ASC"]], // next: get the smallest id > current
    attributes: ["id"],
    limit: 1,
  });

  const prevShort = await Media.findOne({
    where: {
      type: "short",
      id: { [Op.lt]: mediaId },
    },
    order: [["id", "DESC"]], // prev: get the largest id < current
    attributes: ["id"],
    limit: 1,
  });

  return res.json({
    data: result,
    next: prevShort,
    prev: nextShort,
    nextOrPrev: [prevShort, nextShort].filter(Boolean),
  });
});
