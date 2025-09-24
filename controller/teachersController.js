const { catchAsync } = require("../utils/catchAsync");
const {
  Teachers,
  Users,
  Department,
  Faculty,
  DepartmentToLead,
  Files,
  Courses,
  CourseUser,
  Media,
} = require("../models");
const AppError = require("../errors/app-error");
const { Op, where } = require("sequelize");
const { toHash } = require("../utils/passwords");

exports.createTeacher = catchAsync(async (req, res, next) => {
  const {
    fullName,
    year,
    departmentId,
    jobName,
    username,
    password,
    imageId,
    active,
    phoneNumber,
  } = req.body;

  if (!fullName || fullName.length < 4)
    return next(
      new AppError(
        "Full name is required and must be at least 4 characters",
        400
      )
    );
  if (!username || !password)
    return next(new AppError("Username, password, and role are required", 400));

  const existingUser = await Users.findOne({
    where: {
      [Op.or]: [{ username }, { phoneNumber }],
    },
  });
  if (existingUser) return next(new AppError("Username already taken", 400));

  const teacher = await Teachers.create({
    fullName,
    year,
    departmentId,
    jobName,
  });

  if (imageId) {
    const image = await Files.findByPk(imageId);
    if (!image) {
      return next(new AppError("Invalid image ID", 400));
    }

    await teacher.setImage(image);
  }
  const hashedPassword = await toHash(password);
  const user = await Users.create({
    username,
    password: hashedPassword,
    role: "admin",
    teacherId: teacher.id,
    active,
    phoneNumber,
    registerMethod: "Admin tarapyndan döredildi",
  });

  res.status(201).json({
    status: "success",
    data: { teacher, user },
  });
});

exports.updateTeacher = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const {
    active,
    fullName,
    year,
    departmentId,
    jobName,
    phoneNumber,
    username,
    password,
    imageId,
  } = req.body;

  const teacher = await Teachers.findByPk(id);
  if (!teacher) return next(new AppError("Teacher not found", 404));

  const user = await Users.findOne({ where: { teacherId: teacher.id } });
  if (!user) return next(new AppError("Related user not found", 404));

  if (username && username !== user.username) {
    const existingUser = await Users.findOne({ where: { username } });

    if (existingUser && existingUser.id !== user.id) {
      return next(new AppError("Username already taken by another user", 400));
    }

    user.username = username;
  }

  if (phoneNumber && phoneNumber !== user.phoneNumber) {
    const existingUser = await Users.findOne({ where: { phoneNumber } });

    if (existingUser && existingUser.id !== user.id) {
      return next(new AppError("Username already taken by another user", 400));
    }

    user.phoneNumber = phoneNumber;
  }

  if (password) {
    user.password = await toHash(password);
  }
  user.active = active;
  await user.save();

  teacher.fullName = fullName || teacher.fullName;
  teacher.year = year || teacher.year;
  teacher.departmentId = departmentId || teacher.departmentId;
  teacher.jobName = jobName || teacher.jobName;
  await teacher.save();

  if (imageId) {
    const image = await Files.findByPk(imageId);
    if (!image) return next(new AppError("Invalid image ID", 400));
    await teacher.setImage(image);
  }

  res.status(200).json({
    status: "success",
    data: { teacher, user },
  });
});

exports.getTeacher = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const teacher = await Teachers.findByPk(id, {
    include: [
      { model: Department, as: "department", attributes: ["id", "name"] },
      {
        model: Users,
        as: "user",
        attributes: ["id", "username", "active", "phoneNumber"],
      },
      { model: Files, as: "image", attributes: ["id", "path", "small_path"] },
      {
        model: Faculty,
        as: "faculties",
        through: { attributes: [] },
        attributes: ["id", "name"],
      },
    ],
  });

  if (!teacher) return next(new AppError("Teacher not found", 404));
  const result = await teacher.toJSON();

  if (req.include) {
    const courseIds = await CourseUser.findAll({
      where: { teacherId: teacher.id },
    });
    const courses = await Courses.findAll({
      where: {
        id: courseIds.map((row) => row.courseId),
      },
      order: [["id", "desc"]],
    });
    const media = await Media.findAll({
      where: { teacherId: teacher.id },
      include: [
        {
          model: Files,
          as: "file",
          attributes: ["id", "screen", "screen_small"],
        },
      ],
      order: [["id", "desc"]],
    });
    result.courses = courses.map((row) => row.toJSON());
    result.media = media.map((row) => row.toJSON());
  }
  res.status(200).json({
    status: "success",
    data: result,
  });
});

exports.getTeachers = catchAsync(async (req, res, next) => {
  const { page, limit, sort, order, fullName, departmentId, year, active } =
    req.query;

  const queryOptions = {
    where: {},
    order: [["id", "desc"]],
  };
  if (fullName) {
    queryOptions.where.fullName = {
      [Op.like]: `%${fullName}%`,
    };
  }

  if (departmentId) {
    queryOptions.where.departmentId = {
      [Op.in]: departmentId.split(",").map(Number).filter(Boolean),
    };
  }

  if (active) {
    const isActive = active === "true";
    const ids = await Users.findAll({
      where: { active: isActive, teacherId: { [Op.ne]: null } },
    });
    queryOptions.where.id = ids.map((row) => row.teacherId);
  }

  if (page && limit) {
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);

    queryOptions.offset = (parsedPage - 1) * parsedLimit;
    queryOptions.limit = parsedLimit;
  }

  if (year) {
    queryOptions.where.year = {
      [Op.in]: year.split(",").map(Number).filter(Boolean),
    };
  }
  if (sort && order) {
    queryOptions.order[0] = [[sort, order]];
  }

  const { count, rows } = await Teachers.findAndCountAll(queryOptions);
  const isSuperadmin = req.user?.role === "superadmin";

  const data = await Teachers.findAll({
    where: {
      id: rows.map((row) => row.id),
    },
    order: queryOptions.order,
    include: [
      { model: Department, as: "department", attributes: ["id", "name"] },
      {
        model: Department,
        as: "heads",
        through: { attributes: [] },
        attributes: ["id", "name"],
      },
      { model: Files, as: "image", attributes: ["id", "path", "small_path"] },
      {
        model: Users,
        as: "user",
        attributes: [
          "id",
          "username",
          "active",
          "role",
          "last_login",
          ...(isSuperadmin ? ["phoneNumber", "registerMethod"] : []),
        ],
      },
      {
        model: Faculty,
        as: "faculties",
        through: { attributes: [] },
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

exports.deleteTeacher = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const teacher = await Teachers.findByPk(id);
  if (!teacher) return next(new AppError("Teacher not found", 404));

  const user = await Users.findOne({ where: { teacherId: teacher.id } });

  if (user) await user.destroy();
  await teacher.destroy();

  res.status(204).json({ status: "success", data: null });
});

exports.deleteTeachers = catchAsync(async (req, res, next) => {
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

  const deletedCount = await Teachers.destroy({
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

exports.restoreTeacher = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return next(new AppError("Invalid teacher ID", 400));
  }

  const teacher = await Teachers.findByPk(id, { paranoid: false });

  if (!teacher) {
    return next(new AppError("Teacher not found", 404));
  }

  if (!teacher.deletedAt) {
    return next(new AppError("Teacher is not deleted", 400));
  }

  await teacher.restore();

  res.status(200).json({
    status: "success",
    data: {
      teacher,
    },
  });
});

exports.permanentlyDeleteTeacher = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return next(new AppError("Invalid teacher ID", 400));
  }

  const teacher = await Teachers.findByPk(id, { paranoid: false });

  if (!teacher) {
    return next(new AppError("Teacher not found", 404));
  }

  // Hard delete
  await teacher.destroy({ force: true });

  res.status(204).json({
    status: "success",
    data: null,
  });
});

exports.permanentlyDeleteTeachers = catchAsync(async (req, res, next) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.length === 0) {
    return next(
      new AppError("Please provide an array of teacher IDs to delete", 400)
    );
  }

  const invalidId = ids.find((id) => isNaN(id));
  if (invalidId !== undefined) {
    return next(new AppError("All teacher IDs must be valid numbers", 400));
  }
  const deletedCount = await Teachers.destroy({
    where: {
      id: {
        [Op.in]: ids,
      },
    },
    force: true,
  });

  if (deletedCount === 0) {
    return next(new AppError("No teachers found for the provided IDs", 404));
  }

  res.status(200).json({
    status: "success",
    message: `${deletedCount} teachers permanently deleted successfully`,
  });
});
