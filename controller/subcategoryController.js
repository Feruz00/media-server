const { catchAsync } = require("../utils/catchAsync");
const { SubCategory, Category } = require("../models");
const AppError = require("../errors/app-error");
const { Op } = require("sequelize");

// Create a subcategory
exports.createSubCategory = catchAsync(async (req, res, next) => {
  const { title, categoryId } = req.body;

  if (!title || typeof title !== "string" || title.trim() === "") {
    return next(new AppError("Title is required", 400));
  }

  if (!categoryId || isNaN(categoryId)) {
    return next(new AppError("Valid categoryId is required", 400));
  }

  const category = await Category.findByPk(categoryId);
  if (!category) {
    return next(new AppError("Category not found", 404));
  }

  const exists = await SubCategory.findOne({
    where: { title, categoryId },
  });
  if (exists) {
    return next(
      new AppError(
        "Subcategory with this title already exists in this category",
        400
      )
    );
  }

  const newSubCategory = await SubCategory.create({ title, categoryId });

  res.status(201).json({
    status: "success",
    data: {
      subcategory: newSubCategory,
    },
  });
});

// Get a single subcategory
exports.getSubCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return next(new AppError("Invalid subcategory ID", 400));
  }

  const subcategory = await SubCategory.findByPk(id, {
    include: {
      model: Category,
      as: "category",
      attributes: ["id", "title"],
    },
  });

  if (!subcategory) {
    return next(new AppError("Subcategory not found", 404));
  }

  res.status(200).json({
    status: "success",
    data: subcategory,
  });
});

// Get all subcategories (with optional filters)
exports.getSubCategories = catchAsync(async (req, res, next) => {
  const { title, categoryId, page, limit, sort, order, categories } = req.query;

  const queryOptions = {
    where: {},
    include: {
      model: Category,
      as: "category",
      attributes: ["id", "title"],
      required: true,
    },
    order: [["id", "DESC"]],
  };

  if (title) {
    queryOptions.where.title = {
      [Op.like]: `%${title}%`,
    };
  }

  if (categories) {
    const ids = categories
      .split(",")
      .map((id) => parseInt(id))
      .filter((id) => !isNaN(id));
    queryOptions.where.categoryId = { [Op.in]: ids };
  }

  if (categoryId && !isNaN(categoryId)) {
    queryOptions.where.categoryId = categoryId;
  }

  if (sort && order) {
    queryOptions.order = [[sort, order.toUpperCase()]];
  }

  if (page && limit) {
    const p = parseInt(page);
    const l = parseInt(limit);
    queryOptions.offset = (p - 1) * l;
    queryOptions.limit = l;
  }

  const { count, rows } = await SubCategory.findAndCountAll(queryOptions);

  res.status(200).json({
    status: "success",
    count,
    data: rows,
  });
});

// Update a subcategory
exports.updateSubCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { title, categoryId } = req.body;

  if (isNaN(id)) {
    return next(new AppError("Invalid subcategory ID", 400));
  }

  const subcategory = await SubCategory.findByPk(id);
  if (!subcategory) {
    return next(new AppError("Subcategory not found", 404));
  }

  if (title) {
    if (typeof title !== "string" || title.trim() === "") {
      return next(new AppError("Title must be a non-empty string", 400));
    }

    const duplicate = await SubCategory.findOne({
      where: {
        title,
        categoryId: categoryId || subcategory.categoryId,
        id: { [Op.ne]: id },
      },
    });

    if (duplicate) {
      return next(
        new AppError("Subcategory title already exists in this category", 400)
      );
    }

    subcategory.title = title;
  }

  if (categoryId && !isNaN(categoryId)) {
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return next(new AppError("Category not found", 404));
    }

    subcategory.categoryId = categoryId;
  }

  await subcategory.save();

  res.status(200).json({
    status: "success",
    data: {
      subcategory,
    },
  });
});

// Delete a subcategory (soft)
exports.deleteSubCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return next(new AppError("Invalid subcategory ID", 400));
  }

  const subcategory = await SubCategory.findByPk(id);
  if (!subcategory) {
    return next(new AppError("Subcategory not found", 404));
  }

  await subcategory.destroy();

  res.status(204).json({
    status: "success",
    data: null,
  });
});

// Restore a soft-deleted subcategory
exports.restoreSubCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return next(new AppError("Invalid subcategory ID", 400));
  }

  const subcategory = await SubCategory.findByPk(id, { paranoid: false });
  if (!subcategory) {
    return next(new AppError("Subcategory not found", 404));
  }

  if (!subcategory.deletedAt) {
    return next(new AppError("Subcategory is not deleted", 400));
  }

  await subcategory.restore();

  res.status(200).json({
    status: "success",
    data: {
      subcategory,
    },
  });
});

// Hard delete
exports.permanentlyDeleteSubCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return next(new AppError("Invalid subcategory ID", 400));
  }

  const subcategory = await SubCategory.findByPk(id, { paranoid: false });
  if (!subcategory) {
    return next(new AppError("Subcategory not found", 404));
  }

  await subcategory.destroy({ force: true });

  res.status(204).json({
    status: "success",
    data: null,
  });
});
