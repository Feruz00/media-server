const { Department, Teachers, Faculty } = require("../models");
const { catchAsync } = require("../utils/catchAsync");
const AppError = require("../errors/app-error");
const { Op } = require("sequelize");

// CREATE
exports.createDepartment = catchAsync(async (req, res, next) => {
  const { name, description, facultyId, teacherIds } = req.body;

  if (!name || typeof name !== "string" || name.trim() === "") {
    return next(new AppError("Department name is required", 400));
  }

  if (name.length < 2 || name.length > 100) {
    return next(new AppError("Name must be between 2 and 100 characters", 400));
  }

  const exists = await Department.findOne({ where: { name, facultyId } });
  if (exists) {
    return next(
      new AppError(
        "Department with this name already exists in the selected faculty",
        400
      )
    );
  }

  const department = await Department.create({ name, description, facultyId });

  if (Array.isArray(teacherIds) && teacherIds.length > 0) {
    const teachers = await Teachers.findAll({ where: { id: teacherIds } });
    await department.setLeads(teachers);
  }

  res.status(201).json({
    status: "success",
    data: { department },
  });
});

// GET ALL
exports.getDepartments = catchAsync(async (req, res, next) => {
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

  const { count, rows } = await Department.findAndCountAll(queryOptions);

  const data = await Department.findAll({
    where: { id: rows.map((r) => r.id) },
    order: queryOptions.order,
    include: [
      {
        model: Faculty,
        as: "faculty",
        attributes: ["id", "name"],
      },
      {
        model: Teachers,
        as: "leads",
        through: { attributes: [] },
        attributes: ["id", "fullName"],
      },
    ],
  });

  res.status(200).json({
    status: "success",
    count,
    data,
  });
});

// GET ONE
exports.getDepartment = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const department = await Department.findByPk(id, {
    include: [
      { model: Faculty, as: "faculty", attributes: ["id", "name"] },
      {
        model: Teachers,
        as: "leads",
        through: { attributes: [] },
        attributes: ["id", "fullName"],
      },
    ],
  });

  if (!department) return next(new AppError("Department not found", 404));

  res.status(200).json({
    status: "success",
    data: department,
  });
});

// UPDATE
exports.updateDepartment = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { name, description, facultyId, teacherIds } = req.body;

  const department = await Department.findByPk(id);
  if (!department) return next(new AppError("Department not found", 404));

  if (name) department.name = name;
  if (description !== undefined) department.description = description;
  if (facultyId !== undefined) department.facultyId = facultyId;

  await department.save();

  if (Array.isArray(teacherIds)) {
    const teachers = await Teachers.findAll({ where: { id: teacherIds } });
    await department.setLeads(teachers);
  }

  res.status(200).json({
    status: "success",
    data: department,
  });
});

// DELETE (soft)
exports.deleteDepartment = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const department = await Department.findByPk(id);
  if (!department) return next(new AppError("Department not found", 404));

  await department.destroy();

  res.status(204).json({ status: "success", data: null });
});

// MULTIPLE DELETE
exports.deleteDepartments = catchAsync(async (req, res, next) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.some((id) => isNaN(id))) {
    return next(new AppError("All IDs must be valid numbers", 400));
  }

  const deleted = await Department.destroy({ where: { id: { [Op.in]: ids } } });

  if (!deleted) {
    return next(new AppError("No departments deleted", 404));
  }

  res.status(200).json({
    status: "success",
    message: `${deleted} departments deleted successfully`,
  });
});

// RESTORE
exports.restoreDepartment = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const department = await Department.findByPk(id, { paranoid: false });
  if (!department) return next(new AppError("Department not found", 404));
  if (!department.deletedAt)
    return next(new AppError("Department is not deleted", 400));

  await department.restore();

  res.status(200).json({ status: "success", data: department });
});

// HARD DELETE ONE
exports.permanentlyDeleteDepartment = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const department = await Department.findByPk(id, { paranoid: false });
  if (!department) return next(new AppError("Department not found", 404));

  await department.destroy({ force: true });

  res.status(204).json({ status: "success", data: null });
});

// HARD DELETE MULTIPLE
exports.permanentlyDeleteDepartments = catchAsync(async (req, res, next) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.some((id) => isNaN(id))) {
    return next(new AppError("All IDs must be valid numbers", 400));
  }

  const deleted = await Department.destroy({
    where: { id: { [Op.in]: ids } },
    force: true,
  });

  if (!deleted) {
    return next(new AppError("No departments deleted", 404));
  }

  res.status(200).json({
    status: "success",
    message: `${deleted} departments permanently deleted`,
  });
});
