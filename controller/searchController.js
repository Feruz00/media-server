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
  Department,
} = require("../models");
const AppError = require("../errors/app-error");
const { Op } = require("sequelize");

exports.getSearch = catchAsync(async (req, res, next) => {
  const {
    page = 1,
    limit = 10,
    query = "",
    type = "media",
    sort = "id",
    order = "desc",
  } = req.query;

  const queryModels = [
    {
      type: "media",
      model: Media,
      fields: ["title", "description"],
      defaultWhere: { type: "video" },
    },
    {
      type: "teachers",
      model: Teachers,
      fields: ["fullName"],
    },
    {
      type: "courses",
      model: Courses,
      fields: ["name", "description"],
    },
  ];

  const queryModel =
    queryModels.find((row) => row.type === type) || queryModels[0];

  const where = queryModel.defaultWhere ? { ...queryModel.defaultWhere } : {};

  // Build search filter
  const searchWords = query
    .split(" ")
    .map((word) => word.trim())
    .filter((word) => word.length > 0);

  if (searchWords.length > 0) {
    where[Op.or] = [];

    for (const field of queryModel.fields) {
      for (const word of searchWords) {
        where[Op.or].push({
          [field]: { [Op.like]: `%${word}%` },
        });
      }
    }
  }

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const queryOptions = {
    where,
    order: [[sort, order]],
    offset,
    limit: parseInt(limit),
  };

  const { count, rows } = await queryModel.model.findAndCountAll(queryOptions);

  // Second query: include associations for rich data
  const data = await queryModel.model.findAll({
    where: { id: rows.map((row) => row.id) },
    include: [
      type === "media" && {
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

      type === "teachers" && {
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
      type === "teachers" && {
        model: Department,
        as: "department",
        attributes: ["id", "name"],
      },
      type === "courses" && {
        model: Department,
        as: "department",
        attributes: ["id", "name"],
      },
      type === "courses" && {
        model: Teachers,
        as: "teachers",
        attributes: ["id", "fullName", "year", "jobName"],
        include: [
          {
            model: Files,
            as: "image",
            attributes: ["id", "path", "small_path"],
          },
        ],
        through: { attributes: [] },
      },
    ].filter(Boolean),
    order: [[sort, order]],
  });

  res.json({ count, data });
});
