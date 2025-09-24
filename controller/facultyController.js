const { catchAsync } = require("../utils/catchAsync");
const { Faculty, Department, Jobs, Teachers } = require("../models");
const AppError = require("../errors/app-error");
const { Op } = require("sequelize");

exports.createFaculty = catchAsync(async (req, res, next) => {
  const { name, description, teacherIds } = req.body;

  if (!name || typeof name !== "string" || name.trim() === "") {
    return next(new AppError("Name is required", 400));
  }
  if (name.length < 2 || name.length > 100) {
    return next(new AppError("Name must be between 2 and 100 characters", 400));
  }

  const exists = await Faculty.findOne({ where: { name } });
  if (exists) {
    return next(new AppError("Faculty with this name already exists", 400));
  }

  const newFaculty = await Faculty.create(
    { name, description },
    { user: req.user }
  );

  if (Array.isArray(teacherIds) && teacherIds.length > 0) {
    const teachers = await Teachers.findAll({ where: { id: teacherIds } });
    if (teachers) {
      await newFaculty.setLeads(teachers);
    }
  }

  res.status(201).json({
    status: "success",
    data: { faculty: newFaculty },
  });
});

exports.getFaculty = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  if (isNaN(id)) return next(new AppError("Invalid faculty ID", 400));

  const faculty = await Faculty.findByPk(id, {
    include: [
      {
        model: Department,
        as: "departments",
        attributes: ["id", "name", "facultyId"],
      },
      {
        model: Teachers,
        as: "leads",
        attributes: ["id", "fullName"],
        through: { attributes: [] },
      },
      { model: Jobs, as: "jobs", attributes: ["id", "name"] },
    ],
  });

  if (!faculty) return next(new AppError("Faculty not found", 404));

  res.status(200).json({
    status: "success",
    data: faculty,
  });
});

exports.getFaculties = catchAsync(async (req, res, next) => {
  let { sort, order, name, page, limit } = req.query;

  const queryOptions = {
    where: {},
    order: [["id", "DESC"]],
  };

  if (name) {
    queryOptions.where.name = { [Op.like]: `%${name}%` };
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

  const { count, rows } = await Faculty.findAndCountAll(queryOptions);
  const data = await Faculty.findAll({
    where: {
      id: rows.map((row) => row.id),
    },
    order: queryOptions.order,
    include: [
      {
        model: Department,
        as: "departments",
        attributes: ["id", "name", "facultyId"],
      },
      {
        model: Teachers,
        as: "leads",
        attributes: ["id", "fullName"],
        through: { attributes: [] },
      },
      { model: Jobs, as: "jobs", attributes: ["id", "name"] },
    ],
  });
  res.status(200).json({
    status: "success",
    count,
    data,
  });
});

exports.updateFaculty = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { name, description, teacherIds } = req.body;

  if (isNaN(id)) return next(new AppError("Invalid faculty ID", 400));

  if (!name || typeof name !== "string" || name.trim() === "") {
    return next(new AppError("Name is required", 400));
  }
  if (name.length < 2 || name.length > 100) {
    return next(new AppError("Name must be between 2 and 100 characters", 400));
  }

  const faculty = await Faculty.findByPk(id);
  if (!faculty) return next(new AppError("Faculty not found", 404));

  const duplicate = await Faculty.findOne({
    where: {
      name,
      id: { [Op.ne]: id },
    },
  });
  if (duplicate) return next(new AppError("Faculty name already exists", 400));

  faculty.name = name;
  if (description !== undefined) faculty.description = description;

  await faculty.save({ user: req.user });
  if (Array.isArray(teacherIds) && teacherIds.length > 0) {
    const teachers = await Teachers.findAll({ where: { id: teacherIds } });
    if (teachers) {
      await faculty.setLeads(teachers);
    }
  }
  res.status(200).json({
    status: "success",
    data: { faculty },
  });
});

exports.deleteFaculty = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  if (isNaN(id)) return next(new AppError("Invalid faculty ID", 400));

  const faculty = await Faculty.findByPk(id);
  if (!faculty) return next(new AppError("Faculty not found", 404));

  await faculty.destroy({ user: req.user });

  res.status(204).json({ status: "success", data: null });
});

exports.deleteFaculties = catchAsync(async (req, res, next) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.length === 0)
    return next(new AppError("Please provide an array of faculty IDs", 400));

  const invalidId = ids.find((id) => isNaN(id));
  if (invalidId !== undefined)
    return next(new AppError("All faculty IDs must be valid numbers", 400));

  const deletedCount = await Faculty.destroy({
    where: { id: { [Op.in]: ids } },
    individualHooks: true,
    user: req.user,
  });

  if (deletedCount === 0)
    return next(new AppError("No faculties found for the provided IDs", 404));

  res.status(200).json({
    status: "success",
    message: `${deletedCount} faculties deleted successfully`,
  });
});

exports.restoreFaculty = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  if (isNaN(id)) return next(new AppError("Invalid faculty ID", 400));

  const faculty = await Faculty.findByPk(id, { paranoid: false });
  if (!faculty) return next(new AppError("Faculty not found", 404));

  if (!faculty.deletedAt)
    return next(new AppError("Faculty is not deleted", 400));

  await faculty.restore();

  res.status(200).json({
    status: "success",
    data: { faculty },
  });
});

exports.permanentlyDeleteFaculty = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  if (isNaN(id)) return next(new AppError("Invalid faculty ID", 400));

  const faculty = await Faculty.findByPk(id, { paranoid: false });
  if (!faculty) return next(new AppError("Faculty not found", 404));

  await faculty.destroy({ force: true, user: req.user });

  res.status(204).json({ status: "success", data: null });
});

exports.permanentlyDeleteFaculties = catchAsync(async (req, res, next) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0)
    return next(new AppError("Please provide an array of faculty IDs", 400));

  const invalidId = ids.find((id) => isNaN(id));
  if (invalidId !== undefined)
    return next(new AppError("All faculty IDs must be valid numbers", 400));

  const deletedCount = await Faculty.destroy({
    where: { id: { [Op.in]: ids } },
    force: true,
    individualHooks: true,
    user: req.user,
  });

  if (deletedCount === 0)
    return next(new AppError("No faculties found for the provided IDs", 404));

  res.status(200).json({
    status: "success",
    message: `${deletedCount} faculties permanently deleted successfully`,
  });
});
