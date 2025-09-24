const { catchAsync } = require("../utils/catchAsync");

const {
  Users,
  Faculty,
  Department,
  Courses,
  Media,
  Jobs,
  Students,
  Teachers,
  Workers,
} = require("../models");
const AppError = require("../utils/appError");
const { queryHelper } = require("../utils/query-helper");

const getArhieves = catchAsync(async (req, res, next) => {
  const { key = "faculty", ...other } = req.query;
  const items = [
    { key: "faculty", model: Faculty },
    { key: "department", model: Department },
    { key: "job", model: Jobs },
    { key: "student", model: Students },
    { key: "teacher", model: Teachers },

    { key: "worker", model: Workers },

    { key: "course", model: Courses },
    { key: "media", model: Media },
  ];
  const selectedItem = items.find((item) => item.key === key);

  if (!selectedItem) {
    return next(
      new AppError(`Invalid key: ${key}. No matching model found.`, 400)
    );
  }
  const { model } = selectedItem;
  other.isDeleted = true;
  const options = queryHelper({
    query: other,
  });
  const { count, rows } = await model.findAndCountAll(options);
  const ids = rows.map((row) => row.id);
  let data = await model.findAll({
    where: {
      id: ids,
    },
    paranoid: false,
  });

  return res.status(200).json({
    data,
    count,
  });
});

const restoreArchieve = catchAsync(async (req, res, next) => {
  const { key, id } = req.body;
  const items = [
    { key: "faculty", model: Faculty },
    { key: "department", model: Department },
    { key: "job", model: Jobs },
    { key: "user", model: Users },
    { key: "course", model: Courses },
    { key: "media", model: Media },
  ];
  const selectedItem = items.find((item) => item.key === key);
  const { model } = selectedItem;
  const data = await model.findOne({
    where: { id: id },
    paranoid: false,
  });

  if (!data) {
    return next(new AppError("Data not found", 404)); // Fixed error message
  }

  await data.restore();

  return res.status(201).json({});
});

const removeArchieve = catchAsync(async (req, res, next) => {
  const { key, id } = req.body;
  const items = [
    { key: "faculty", model: Faculty },
    { key: "department", model: Department },
    { key: "job", model: Jobs },
    { key: "user", model: Users },
    { key: "course", model: Courses },
    { key: "media", model: Media },
  ];
  const selectedItem = items.find((item) => item.key === key);
  const { model } = selectedItem;
  const data = await model.findOne({
    where: { id: id },
    paranoid: false,
  });

  if (!data) {
    return next(new AppError("Data not found", 404)); // Fixed error message
  }

  await data.destroy({ force: true, user: req.user });

  return res.status(201).json({});
});

module.exports = { getArhieves, removeArchieve, restoreArchieve };
