const { catchAsync } = require("../utils/catchAsync");
const {
  Users,
  Jobs,
  Department,
  Pictures,
  Views,
  Comments,
  Media,
} = require("../models");
const { queryHelper } = require("../utils/query-helper");
const xlsx = require("xlsx");
const bcrypt = require("bcryptjs");
const AppError = require("../errors/app-error");
const { toHash } = require("../utils/passwords");
const fs = require("fs");
const { Op, literal, fn, col } = require("sequelize");
const createUser = catchAsync(async (req, res, next) => {
  const { password, imageId } = req.body;
  // console.log(req.body);
  const hashedPassword = await toHash(password);
  const data = await Users.create(
    { ...req.body, password: hashedPassword },
    { user: req.user }
  );
  if (imageId) {
    const picture = await Pictures.findByPk(imageId);

    await data.setPicture(picture);
  }
  res.json({ data });
});

const getUsers = catchAsync(async (req, res, next) => {
  const options = queryHelper({
    query: req.query,
    filteredColumns: ["jobType", "role", "status", "departmentId", "jobId"],
  });
  const { count, rows } = await Users.findAndCountAll(options);
  const ids = rows.map((row) => row.id);
  const data = await Users.findAll({
    where: {
      id: ids,
    },
    attributes: {
      exclude: ["password"],
    },
    order: options.order,
    include: [
      {
        model: Jobs,
        as: "jobs",
        attributes: ["name"],
      },
      {
        model: Department,
        as: "department",
        attributes: ["name"],
      },
      {
        model: Pictures,
        as: "picture",
        attributes: ["path", "small_path"],
      },
    ],
  });
  return res.json({
    data,
    count,
  });
});

const getUser = catchAsync(async (req, res, next) => {
  const data = await Users.findByPk(req.params.id, {
    attributes: {
      exclude: ["password"],
    },
    include: ["picture"],
  });
  if (!data) {
    return next(new AppError("User not found!", 404));
  }
  return res.json({
    data,
  });
});

const getRemainigTimeUser = catchAsync(async (req, res, next) => {
  const data = await Users.findByPk(req.params.id, {
    attributes: ["resetExpires"],
  });
  if (!data || data?.active) {
    return next(new AppError("User not found!", 404));
  }
  return res.json({
    data,
  });
});

const updateUser = catchAsync(async (req, res, next) => {
  const data = await Users.findByPk(req.params.id);
  const { imageId, password, ...other } = req.body;
  if (!data) {
    return next(new AppError("User not found!", 404));
  }

  if (password) {
    const hashedPassword = await toHash(password);
    other.password = hashedPassword;
  }

  await data.update(other, { user: req.user });

  if (imageId) {
    const picture = await Pictures.findByPk(imageId);

    await data.setPicture(picture);
  }

  return res.json({ data });
});

const deleteUser = catchAsync(async (req, res, next) => {
  const data = await Users.findByPk(req.params.id);
  if (!data) {
    return next(new AppError("User not found!", 404));
  }

  await data.destroy({ user: req.user });
  return res.status(204).json({});
});

const deleteUsers = catchAsync(async (req, res, next) => {
  const data = await Users.findAll({
    where: {
      id: req.params.id,
    },
  });
  if (!data) {
    return next(new AppError("User not found!", 404));
  }

  await data.destroy({ user: req.user });
  return res.status(204).json({});
});

const restoreUser = catchAsync(async (req, res, next) => {
  const data = await Users.findOne({
    where: { id: req.params.id },
    paranoid: false,
  });
  if (!data) {
    return next(new AppError("User not found!", 404));
  }
  await data.restore();
  return res.json({
    data,
  });
});

const permanentlyDeleteUser = catchAsync(async (req, res, next) => {
  const data = await Users.findOne({
    where: { id: req.params.id },
    paranoid: false,
    include: ["picture"],
  });
  if (!data) {
    return next(new AppError("User not found!", 404));
  }
  await removeFile(data.picture.path);
  if (data.picture.small_path !== data.picture.path) {
    await removeFile(data.picture.small_path);
  }
  await data.destroy({ force: true });

  return res.status(204).json({});
});

const permanentlyDeleteUsers = catchAsync(async (req, res, next) => {
  const data = await Users.findAll({
    where: { id: req.body.id },
    paranoid: false,
  });

  for (const user of data) {
    await removeFile(user.picture.path);
    if (user.picture.small_path !== user.picture.path) {
      await removeFile(user.picture.small_path);
    }
  }

  await data.destroy({ force: true });

  return res.status(204).json({});
});

const importUsersByExcel = catchAsync(async (req, res, next) => {
  // console.log(req.file.buffer);

  const workbook = xlsx.read(req.file.buffer, { type: "buffer" });

  // console.log(workbook);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const jsonData = xlsx.utils.sheet_to_json(sheet);

  const result = await Promise.all(
    jsonData.map(async (row) => {
      const hashedPassword = await toHash(row.password);
      return { ...row, password: hashedPassword };
    })
  );

  const data = await Users.bulkCreate(result);
  return res.json({ data });
});

const removeFile = async (file) => {
  if (!file) return; // Skip if no path

  const absolutePath = file;

  fs.unlink(absolutePath, (err) => {
    if (err) {
      console.error(`Failed to delete file: ${absolutePath}`, err);
    } else {
      console.log("Successfully deleted", absolutePath);
    }
  });
};

// New controller: Get user comments
const getUserComments = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { page = 1, limit = 10, startDate, endDate } = req.query;

  const user = await Users.findByPk(id);
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  const commentQuery = {};
  if (startDate && dayjs(startDate, "DD-MM-YYYY").isValid()) {
    commentQuery.createdAt = {
      ...commentQuery.createdAt,
      [Op.gte]: dayjs(startDate, "DD-MM-YYYY").startOf("day").toDate(),
    };
  }
  if (endDate && dayjs(endDate, "DD-MM-YYYY").isValid()) {
    commentQuery.createdAt = {
      ...commentQuery.createdAt,
      [Op.lte]: dayjs(endDate, "DD-MM-YYYY").endOf("day").toDate(),
    };
  }

  const queryOptions = {
    attributes: [
      "id",
      "text",
      "createdAt",
      [fn("COUNT", col("comments.id")), "totalComments"],
    ],
    where: { userId: id, ...commentQuery },
    include: [
      {
        model: Media,
        as: "media",
        attributes: ["id", "title"],
      },
    ],
    group: ["Comments.id", "media.id"],
    order: [["createdAt", "DESC"]],
  };

  if (page && limit) {
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);
    queryOptions.offset = (parsedPage - 1) * parsedLimit;
    queryOptions.limit = parsedLimit;
  }

  const { count, rows } = await Comments.findAndCountAll(queryOptions);
  const comments = rows.map((row) => {
    const json = row.toJSON();
    return {
      id: json.id,
      text: json.text,
      createdAt: json.createdAt,
      media: json.media,
    };
  });

  return res.json({
    count: Array.isArray(count) ? count.length : count,
    data: comments,
  });
});

// New controller: Get user views
const getUserViews = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const {
    page = 1,
    limit = 10,
    startDate,
    endDate,
    percentage = 60,
  } = req.query;

  const user = await Users.findByPk(id);
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  const viewQuery = {};
  if (startDate && dayjs(startDate, "DD-MM-YYYY").isValid()) {
    viewQuery.createdAt = {
      ...viewQuery.createdAt,
      [Op.gte]: dayjs(startDate, "DD-MM-YYYY").startOf("day").toDate(),
    };
  }
  if (endDate && dayjs(endDate, "DD-MM-YYYY").isValid()) {
    viewQuery.createdAt = {
      ...viewQuery.createdAt,
      [Op.lte]: dayjs(endDate, "DD-MM-YYYY").endOf("day").toDate(),
    };
  }

  const per = Number(percentage) || 60;

  const queryOptions = {
    attributes: [
      "id",
      "watchedDuration",
      "totalDuration",
      "createdAt",
      [fn("COUNT", col("views.id")), "totalViews"],
    ],
    where: {
      userId: id,
      ...viewQuery,
      watchedDuration: {
        [Op.gte]: literal(`(${per} / 100.0 * views.totalDuration)`),
      },
    },
    include: [
      {
        model: Media,
        as: "media",
        attributes: ["id", "title"],
      },
    ],
    group: ["Views.id", "media.id"],
    order: [["createdAt", "DESC"]],
  };

  if (page && limit) {
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);
    queryOptions.offset = (parsedPage - 1) * parsedLimit;
    queryOptions.limit = parsedLimit;
  }

  const { count, rows } = await Views.findAndCountAll(queryOptions);
  const views = rows.map((row) => {
    const json = row.toJSON();
    return {
      id: json.id,
      watchedDuration: json.watchedDuration,
      totalDuration: json.totalDuration,
      createdAt: json.createdAt,
      media: json.media,
    };
  });

  return res.json({
    count: Array.isArray(count) ? count.length : count,
    data: views,
  });
});

module.exports = {
  createUser,
  getUser,
  getUsers,
  updateUser,
  deleteUser,
  importUsersByExcel,
  restoreUser,
  permanentlyDeleteUser,
  deleteUsers,
  permanentlyDeleteUsers,
  getUserComments,
  getUserViews,
  getRemainigTimeUser,
};
