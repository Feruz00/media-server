const { catchAsync } = require("../utils/catchAsync");
const { Students, Users, Jobs, Files } = require("../models");
const AppError = require("../errors/app-error");
const { Op } = require("sequelize");
const { toHash } = require("../utils/passwords");

exports.createStudent = catchAsync(async (req, res, next) => {
  const {
    fullName,
    year,
    jobId,
    username,
    password,
    imageId,
    active,
    phoneNumber,
  } = req.body;

  if (!fullName || fullName.length < 4) {
    return next(
      new AppError(
        "Full name is required and must be at least 4 characters",
        400
      )
    );
  }
  if (!username || !password) {
    return next(new AppError("Username, password, and role are required", 400));
  }

  const existingUser = await Users.findOne({
    where: {
      [Op.or]: [{ username }, { phoneNumber }],
    },
  });
  if (existingUser) {
    return next(new AppError("Username already taken", 400));
  }

  const student = await Students.create({
    fullName,
    year,
    jobId,
  });

  if (imageId) {
    const image = await Files.findByPk(imageId);
    if (!image) {
      return next(new AppError("Invalid image ID", 400));
    }
    await student.setImage(image);
  }

  const hashedPassword = await toHash(password);
  const user = await Users.create({
    username,
    password: hashedPassword,
    role: "user",
    teacherId: null,
    studentId: student.id,
    active,
    phoneNumber,
    registerMethod: "Admin tarapyndan döredildi",
  });

  res.status(201).json({
    status: "success",
    data: { student, user },
  });
});

exports.updateStudent = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const {
    fullName,
    year,
    jobId,
    username,
    password,
    imageId,
    active,
    phoneNumber,
  } = req.body;

  const student = await Students.findByPk(id);
  if (!student) return next(new AppError("Student not found", 404));

  const user = await Users.findOne({ where: { studentId: student.id } });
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

  student.fullName = fullName || student.fullName;
  student.year = year || student.year;
  student.jobId = jobId || student.jobId;
  await student.save();

  if (imageId) {
    const image = await Files.findByPk(imageId);
    if (!image) return next(new AppError("Invalid image ID", 400));
    await student.setImage(image);
  }

  res.status(200).json({
    status: "success",
    data: { student, user },
  });
});

exports.getStudent = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const student = await Students.findByPk(id, {
    include: [
      { model: Jobs, as: "job", attributes: ["id", "name"] },
      {
        model: Users,
        as: "user",
        attributes: ["id", "username", "role", "active", "phoneNumber"],
      },
      { model: Files, as: "image", attributes: ["id", "path", "small_path"] },
    ],
  });

  if (!student) return next(new AppError("Student not found", 404));

  res.status(200).json({
    status: "success",
    data: student,
  });
});

exports.getStudents = catchAsync(async (req, res, next) => {
  const { page, limit, sort, order, fullName, jobId, year, active } = req.query;

  const queryOptions = {
    where: {},
    order: [["id", "desc"]],
  };
  if (fullName) {
    queryOptions.where.fullName = {
      [Op.like]: `%${fullName}%`,
    };
  }

  if (jobId) {
    queryOptions.where.jobId = {
      [Op.in]: jobId.split(",").map(Number).filter(Boolean),
    };
  }
  if (active) {
    const isActive = active === "true";
    const ids = await Users.findAll({
      where: { active: isActive, studentId: { [Op.ne]: null } },
    });

    queryOptions.where.id = {
      [Op.in]: ids.map((row) => row.studentId),
    };
  }
  if (year) {
    queryOptions.where.year = {
      [Op.in]: year.split(",").map(Number).filter(Boolean),
    };
  }
  if (page && limit) {
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);

    queryOptions.offset = (parsedPage - 1) * parsedLimit;
    queryOptions.limit = parsedLimit;
  }

  if (sort && order) {
    queryOptions.order = [[sort, order]];
  }

  const { count, rows } = await Students.findAndCountAll(queryOptions);
  const isSuperadmin = req.user?.role === "superadmin";
  const data = await Students.findAll({
    where: {
      id: rows.map((row) => row.id),
    },
    order: queryOptions.order,
    include: [
      { model: Jobs, as: "job", attributes: ["id", "name"] },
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
      { model: Files, as: "image", attributes: ["id", "path", "small_path"] },
    ],
  });

  res.status(200).json({
    status: "success",
    count,
    data,
  });
});

exports.deleteStudent = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const student = await Students.findByPk(id);
  if (!student) return next(new AppError("Student not found", 404));

  const user = await Users.findOne({ where: { studentId: student.id } });
  if (user) await user.destroy();

  await student.destroy();

  res.status(204).json({ status: "success", data: null });
});

exports.deleteStudents = catchAsync(async (req, res, next) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.length === 0) {
    return next(
      new AppError("Please provide an array of student IDs to delete", 400)
    );
  }

  const invalidId = ids.find((id) => isNaN(id));
  if (invalidId !== undefined) {
    return next(new AppError("All student IDs must be valid numbers", 400));
  }

  const deletedCount = await Students.destroy({
    where: {
      id: {
        [Op.in]: ids,
      },
    },
  });

  if (deletedCount === 0) {
    return next(new AppError("No students found for the provided IDs", 404));
  }

  res.status(200).json({
    status: "success",
    message: `${deletedCount} students deleted successfully`,
  });
});

exports.restoreStudent = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return next(new AppError("Invalid student ID", 400));
  }

  const student = await Students.findByPk(id, { paranoid: false });

  if (!student) {
    return next(new AppError("Student not found", 404));
  }

  if (!student.deletedAt) {
    return next(new AppError("Student is not deleted", 400));
  }

  await student.restore();

  res.status(200).json({
    status: "success",
    data: { student },
  });
});

exports.permanentlyDeleteStudent = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return next(new AppError("Invalid student ID", 400));
  }

  const student = await Students.findByPk(id, { paranoid: false });

  if (!student) {
    return next(new AppError("Student not found", 404));
  }

  await student.destroy({ force: true });

  res.status(204).json({
    status: "success",
    data: null,
  });
});

exports.permanentlyDeleteStudents = catchAsync(async (req, res, next) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.length === 0) {
    return next(
      new AppError("Please provide an array of student IDs to delete", 400)
    );
  }

  const invalidId = ids.find((id) => isNaN(id));
  if (invalidId !== undefined) {
    return next(new AppError("All student IDs must be valid numbers", 400));
  }

  const deletedCount = await Students.destroy({
    where: {
      id: {
        [Op.in]: ids,
      },
    },
    force: true,
  });

  if (deletedCount === 0) {
    return next(new AppError("No students found for the provided IDs", 404));
  }

  res.status(200).json({
    status: "success",
    message: `${deletedCount} students permanently deleted successfully`,
  });
});
