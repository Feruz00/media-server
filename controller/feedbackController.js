"use strict";
const { catchAsync } = require("../utils/catchAsync");
const { Feedback } = require("../models");
const AppError = require("../errors/app-error");
const { Op } = require("sequelize");

exports.createFeedback = catchAsync(async (req, res, next) => {
  const { fullName, phone, text } = req.body;

  if (!fullName || typeof fullName !== "string" || fullName.trim() === "") {
    return next(new AppError("Ady we familiýasy hökman bolmaly", 400));
  }

  if (!phone || typeof phone !== "string" || phone.trim() === "") {
    return next(new AppError("Telefon belgisi hökman bolmaly", 400));
  }

  if (!text || typeof text !== "string" || text.trim() === "") {
    return next(new AppError("Teswir boş bolmaly däl", 400));
  }

  const newFeedback = await Feedback.create({ fullName, phone, text });

  res.status(201).json({
    status: "success",
    data: newFeedback,
  });
});

exports.getFeedback = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  if (isNaN(id)) return next(new AppError("Nädogry ID", 400));

  const feedback = await Feedback.findByPk(id);
  if (!feedback) return next(new AppError("Teswir tapylmady", 404));

  res.status(200).json({
    status: "success",
    data: feedback,
  });
});

exports.getFeedbacks = catchAsync(async (req, res, next) => {
  let { sort, order, fullName, phone, page, limit } = req.query;
  const queryOptions = {
    where: {},
    order: [["id", "DESC"]],
  };

  if (fullName) {
    queryOptions.where.fullName = { [Op.like]: `%${fullName}%` };
  }
  if (phone) {
    queryOptions.where.phone = { [Op.like]: `%${phone}%` };
  }

  if (page && limit) {
    page = parseInt(page);
    limit = parseInt(limit);
    queryOptions.offset = (page - 1) * limit;
    queryOptions.limit = limit;
  }

  if (sort && order) {
    queryOptions.order = [[sort, order]];
  }

  const { count, rows } = await Feedback.findAndCountAll(queryOptions);

  res.status(200).json({
    status: "success",
    count,
    data: rows,
  });
});

exports.deleteFeedback = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  if (isNaN(id)) return next(new AppError("Nädogry ID", 400));

  const feedback = await Feedback.findByPk(id);
  if (!feedback) return next(new AppError("Teswir tapylmady", 404));

  await feedback.destroy();

  res.status(204).json({ status: "success", data: null });
});

exports.deleteFeedbacks = catchAsync(async (req, res, next) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.length === 0)
    return next(new AppError("ID sanawyny giriziň", 400));

  const invalidId = ids.find((id) => isNaN(id));
  if (invalidId !== undefined)
    return next(new AppError("ID'ler diňe san bolmaly", 400));

  const deletedCount = await Feedback.destroy({
    where: { id: { [Op.in]: ids } },
  });

  if (deletedCount === 0) return next(new AppError("Teswir tapylmady", 404));

  res.status(200).json({
    status: "success",
    message: `${deletedCount} teswir pozuldy`,
  });
});
