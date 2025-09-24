const { Jobs, Faculty } = require("../models");
const { catchAsync } = require("../utils/catchAsync");
const AppError = require("../errors/app-error");
const { Op } = require("sequelize");

// CREATE a new Job
exports.createJob = catchAsync(async (req, res, next) => {
  const { name, description, facultyId } = req.body;

  if (!name || typeof name !== "string" || name.trim() === "") {
    return next(new AppError("Job name is required", 400));
  }
  if (name.length < 2 || name.length > 100) {
    return next(
      new AppError("Job name must be between 2 and 100 characters", 400)
    );
  }

  // Optional: check if job with same name exists under same faculty
  const exists = await Jobs.findOne({ where: { name, facultyId } });
  if (exists) {
    return next(
      new AppError(
        "Job with this name already exists in the selected faculty",
        400
      )
    );
  }

  const job = await Jobs.create({ name, description, facultyId });

  res.status(201).json({
    status: "success",
    data: { job },
  });
});

// GET all jobs with optional filters, pagination, sorting
exports.getJobs = catchAsync(async (req, res, next) => {
  let { sort, order, name, page, limit, facultyId } = req.query;

  const queryOptions = {
    where: {},
    order: [["id", "DESC"]],
  };

  if (name) {
    queryOptions.where.name = { [Op.like]: `%${name}%` };
  }
  if (facultyId) {
    queryOptions.where.facultyId = {
      [Op.in]: facultyId.split(",").map(Number).filter(Boolean),
    };
  }
  if (sort && order) {
    queryOptions.order = [[sort, order]];
  }
  if (page && limit) {
    page = parseInt(page);
    limit = parseInt(limit);
    queryOptions.offset = (page - 1) * limit;
    queryOptions.limit = limit;
  }

  const { count, rows } = await Jobs.findAndCountAll(queryOptions);

  // Fetch full data with faculty included
  const data = await Jobs.findAll({
    where: { id: rows.map((r) => r.id) },
    order: queryOptions.order,
    include: [
      {
        model: Faculty,
        as: "faculty",
        attributes: ["id", "name"],
      },
    ],
  });

  res.status(200).json({
    status: "success",
    count,
    data,
  });
});

// GET one Job by ID
exports.getJob = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const job = await Jobs.findByPk(id, {
    include: [{ model: Faculty, as: "faculty", attributes: ["id", "name"] }],
  });

  if (!job) return next(new AppError("Job not found", 404));

  res.status(200).json({
    status: "success",
    data: job,
  });
});

// UPDATE a Job by ID
exports.updateJob = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { name, description, facultyId } = req.body;

  const job = await Jobs.findByPk(id);
  if (!job) return next(new AppError("Job not found", 404));

  if (name) {
    if (typeof name !== "string" || name.trim() === "") {
      return next(new AppError("Job name must be a non-empty string", 400));
    }
    if (name.length < 2 || name.length > 100) {
      return next(
        new AppError("Job name must be between 2 and 100 characters", 400)
      );
    }
    job.name = name;
  }
  if (description !== undefined) job.description = description;
  if (facultyId !== undefined) job.facultyId = facultyId;

  await job.save();

  res.status(200).json({
    status: "success",
    data: job,
  });
});

// SOFT DELETE a Job
exports.deleteJob = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const job = await Jobs.findByPk(id);
  if (!job) return next(new AppError("Job not found", 404));

  await job.destroy();

  res.status(204).json({ status: "success", data: null });
});

// DELETE multiple Jobs (soft)
exports.deleteJobs = catchAsync(async (req, res, next) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.some((id) => isNaN(id))) {
    return next(new AppError("All IDs must be valid numbers", 400));
  }

  const deletedCount = await Jobs.destroy({ where: { id: { [Op.in]: ids } } });

  if (!deletedCount) {
    return next(new AppError("No jobs deleted", 404));
  }

  res.status(200).json({
    status: "success",
    message: `${deletedCount} jobs deleted successfully`,
  });
});

// RESTORE a soft deleted Job
exports.restoreJob = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const job = await Jobs.findByPk(id, { paranoid: false });
  if (!job) return next(new AppError("Job not found", 404));
  if (!job.deletedAt) return next(new AppError("Job is not deleted", 400));

  await job.restore();

  res.status(200).json({ status: "success", data: job });
});

// HARD DELETE a Job permanently
exports.permanentlyDeleteJob = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const job = await Jobs.findByPk(id, { paranoid: false });
  if (!job) return next(new AppError("Job not found", 404));

  await job.destroy({ force: true });

  res.status(204).json({ status: "success", data: null });
});

// HARD DELETE multiple Jobs permanently
exports.permanentlyDeleteJobs = catchAsync(async (req, res, next) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.some((id) => isNaN(id))) {
    return next(new AppError("All IDs must be valid numbers", 400));
  }

  const deletedCount = await Jobs.destroy({
    where: { id: { [Op.in]: ids } },
    force: true,
  });

  if (!deletedCount) {
    return next(new AppError("No jobs deleted", 404));
  }

  res.status(200).json({
    status: "success",
    message: `${deletedCount} jobs permanently deleted`,
  });
});
