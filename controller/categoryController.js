const { catchAsync } = require("../utils/catchAsync");
const { Category, SubCategory } = require("../models");
const AppError = require("../errors/app-error");
const { Op } = require("sequelize");

exports.createCategory = catchAsync(async (req, res, next) => {
  const { title } = req.body;

  if (!title || typeof title !== "string" || title.trim() === "") {
    return next(new AppError("Title is required", 400));
  }

  if (title.length < 2 || title.length > 100) {
    return next(
      new AppError("Title must be between 2 and 100 characters", 400)
    );
  }

  const exists = await Category.findOne({ where: { title } });
  if (exists) {
    return next(new AppError("Category with this title already exists", 400));
  }

  const newCategory = await Category.create({ title });

  return res.status(201).json({
    status: "success",
    data: {
      category: newCategory,
    },
  });
});

exports.getCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  if (isNaN(id)) {
    return next(new AppError("Invalid category ID", 400));
  }

  const queryOptions = {};
  if (req.include) {
    queryOptions.include = [
      {
        model: SubCategory,
        as: "subcategories",
        attributes: ["title", "id"],
        order: [["title", "ASC"]],
      },
    ];
  }

  const category = await Category.findByPk(id, queryOptions);

  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: category,
  });
});

exports.getCategories = catchAsync(async (req, res, next) => {
  const { sort, order, title, page, limit } = req.query;

  const queryOptions = {
    where: {},
    order: [["id", "desc"]],
  };

  if (title) {
    queryOptions.where.title = {
      [Op.like]: `%${title}%`,
    };
  }

  if (page && limit) {
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);

    queryOptions.offset = (parsedPage - 1) * parsedLimit;
    queryOptions.limt = parsedLimit;
  }

  if (sort && order) {
    queryOptions.order[0] = [[sort, order]];
  }

  const { count, rows } = await Category.findAndCountAll(queryOptions);
  const data = await Category.findAll({
    where: {
      id: rows.map((row) => row.id),
    },
    order: req.include
      ? [
          ...queryOptions.order,
          [{ model: SubCategory, as: "subcategories" }, "title", "ASC"],
        ]
      : queryOptions.order,
    include: req.include
      ? {
          model: SubCategory,
          as: "subcategories",
          attributes: ["title", "id"],
        }
      : [],
  });

  res.status(200).json({
    status: "success",
    count: count,
    data: data,
  });
});

exports.updateCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { title } = req.body;

  if (isNaN(id)) {
    return next(new AppError("Invalid category ID", 400));
  }

  if (!title || typeof title !== "string" || title.trim() === "") {
    return next(new AppError("Title is required", 400));
  }

  if (title.length < 2 || title.length > 100) {
    return next(
      new AppError("Title must be between 2 and 100 characters", 400)
    );
  }

  const category = await Category.findByPk(id);
  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  const duplicate = await Category.findOne({
    where: {
      title,
      id: { [Op.ne]: id },
    },
  });
  if (duplicate) {
    return next(new AppError("Category title already exists", 400));
  }

  category.title = title;
  await category.save();

  res.status(200).json({
    status: "success",
    data: {
      category,
    },
  });
});

exports.deleteCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return next(new AppError("Invalid category ID", 400));
  }

  const category = await Category.findByPk(id);
  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  await category.destroy();

  res.status(204).json({
    status: "success",
    data: null,
  });
});

exports.deleteCategories = catchAsync(async (req, res, next) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.length === 0) {
    return next(
      new AppError("Please provide an array of category IDs to delete", 400)
    );
  }

  const invalidId = ids.find((id) => isNaN(id));
  if (invalidId !== undefined) {
    return next(new AppError("All category IDs must be valid numbers", 400));
  }

  const deletedCount = await Category.destroy({
    where: {
      id: {
        [Op.in]: ids,
      },
    },
  });

  if (deletedCount === 0) {
    return next(new AppError("No categories found for the provided IDs", 404));
  }

  res.status(200).json({
    status: "success",
    message: `${deletedCount} categories deleted successfully`,
  });
});

exports.restoreCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return next(new AppError("Invalid category ID", 400));
  }

  const category = await Category.findByPk(id, { paranoid: false });

  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  if (!category.deletedAt) {
    return next(new AppError("Category is not deleted", 400));
  }

  await category.restore();

  res.status(200).json({
    status: "success",
    data: {
      category,
    },
  });
});

exports.permanentlyDeleteCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return next(new AppError("Invalid category ID", 400));
  }

  // Find category including soft-deleted ones
  const category = await Category.findByPk(id, { paranoid: false });

  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  // Hard delete
  await category.destroy({ force: true });

  res.status(204).json({
    status: "success",
    data: null,
  });
});

exports.permanentlyDeleteCategories = catchAsync(async (req, res, next) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.length === 0) {
    return next(
      new AppError("Please provide an array of category IDs to delete", 400)
    );
  }

  const invalidId = ids.find((id) => isNaN(id));
  if (invalidId !== undefined) {
    return next(new AppError("All category IDs must be valid numbers", 400));
  }
  const deletedCount = await Category.destroy({
    where: {
      id: {
        [Op.in]: ids,
      },
    },
    force: true,
  });

  if (deletedCount === 0) {
    return next(new AppError("No categories found for the provided IDs", 404));
  }

  res.status(200).json({
    status: "success",
    message: `${deletedCount} categories permanently deleted successfully`,
  });
});
