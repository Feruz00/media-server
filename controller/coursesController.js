const { catchAsync } = require("../utils/catchAsync");
const {
  Courses,
  Department,
  Teachers,
  Files,
  CourseUser,
} = require("../models");
const AppError = require("../errors/app-error");
const { Op } = require("sequelize");

// CREATE
exports.createCourse = catchAsync(async (req, res, next) => {
  const { name, departmentId, description, teacherIds = [] } = req.body;

  if (!name || name.length < 3)
    return next(new AppError("Course name must be at least 3 characters", 400));

  const department = await Department.findByPk(departmentId);
  if (!department)
    return next(new AppError("Selected department does not exist", 404));

  const course = await Courses.create({ name, departmentId, description });

  if (teacherIds.length) {
    const teachers = await Teachers.findAll({
      where: { id: { [Op.in]: teacherIds } },
    });
    await course.setTeachers(teachers);
  }

  res.status(201).json({ status: "success", data: { course } });
});

// UPDATE
exports.updateCourse = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { name, departmentId, description, teacherIds = [] } = req.body;

  const course = await Courses.findByPk(id);
  if (!course) return next(new AppError("Course not found", 404));

  if (name && name.length < 3)
    return next(new AppError("Course name must be at least 3 characters", 400));

  if (departmentId) {
    const department = await Department.findByPk(departmentId);
    if (!department)
      return next(new AppError("Selected department does not exist", 404));
    course.departmentId = departmentId;
  }

  course.name = name || course.name;
  course.description = description ?? course.description;

  await course.save();

  if (teacherIds.length) {
    const teachers = await Teachers.findAll({
      where: { id: { [Op.in]: teacherIds } },
    });
    await course.setTeachers(teachers);
  }

  res.status(200).json({ status: "success", data: { course } });
});

// GET ONE
exports.getCourse = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const course = await Courses.findByPk(id, {
    include: [
      {
        model: Department,
        as: "department",
        attributes: ["id", "name"],
      },
      {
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
    ],
  });

  if (!course) return next(new AppError("Course not found", 404));

  res.status(200).json({ status: "success", data: course });
});

// GET ALL
exports.getCourses = catchAsync(async (req, res, next) => {
  const { page, limit, sort, order, name, departmentId, teacherId } = req.query;

  const queryOptions = {
    where: {},
    order: [["id", "desc"]],
  };

  if (name) {
    queryOptions.where.name = { [Op.like]: `%${name}%` };
  }

  if (teacherId) {
    const teachers = await CourseUser.findAll({
      where: { teacherId: teacherId },
    });

    queryOptions.where.id = {
      [Op.in]: teachers.map((row) => row.courseId),
    };
  }
  if (departmentId) {
    queryOptions.where.departmentId = {
      [Op.in]: departmentId.split(",").map(Number).filter(Boolean),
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

  const { count, rows } = await Courses.findAndCountAll(queryOptions);
  const data = await Courses.findAll({
    where: { id: rows.map((row) => row.id) },
    include: [
      {
        model: Department,
        as: "department",
        attributes: ["id", "name"],
      },
      {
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
    ],
    order: queryOptions.order,
  });
  res.status(200).json({ status: "success", count, data: data });
});

// SOFT DELETE
exports.deleteCourse = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const course = await Courses.findByPk(id);
  if (!course) return next(new AppError("Course not found", 404));

  await course.destroy();

  res.status(204).json({ status: "success", data: null });
});

// BULK DELETE
exports.deleteCourses = catchAsync(async (req, res, next) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0)
    return next(new AppError("Provide a valid array of IDs", 400));

  const count = await Courses.destroy({
    where: { id: { [Op.in]: ids } },
  });

  res.status(200).json({
    status: "success",
    message: `${count} courses deleted`,
  });
});

// RESTORE
exports.restoreCourse = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const course = await Courses.findByPk(id, { paranoid: false });
  if (!course) return next(new AppError("Course not found", 404));
  if (!course.deletedAt)
    return next(new AppError("Course is not deleted", 400));

  await course.restore();

  res.status(200).json({ status: "success", data: { course } });
});

// PERMANENT DELETE
exports.permanentlyDeleteCourse = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const course = await Courses.findByPk(id, { paranoid: false });
  if (!course) return next(new AppError("Course not found", 404));

  await course.destroy({ force: true });

  res.status(204).json({ status: "success", data: null });
});

// PERMANENT BULK DELETE
exports.permanentlyDeleteCourses = catchAsync(async (req, res, next) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0)
    return next(new AppError("Provide valid array of IDs", 400));

  const count = await Courses.destroy({
    where: { id: { [Op.in]: ids } },
    force: true,
  });

  res.status(200).json({
    status: "success",
    message: `${count} courses permanently deleted`,
  });
});
