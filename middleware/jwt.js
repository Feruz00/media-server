const { promisify } = require("util");
const jwt = require("jsonwebtoken");
const { catchAsync } = require("./../utils/catchAsync");

const {
  Users,
  Faculty,
  Department,
  Files,
  Teachers,

  Students,
  Workers,
} = require("../models");
const AppError = require("../errors/app-error");
const { Op } = require("sequelize");
const verifyToken = require("./verifyToken");
const include = [
  {
    model: Teachers,
    as: "teacher",
    attributes: ["id", "fullName"],
    include: [
      {
        model: Files,
        as: "image",
        attributes: ["id", "path", "small_path"],
      },
      {
        model: Department,
        as: "heads",
        attributes: ["id"],
        through: { attributes: [] },
      },
      {
        model: Faculty,
        as: "faculties",
        attributes: ["id"],
        through: { attributes: [] },
      },
    ],
  },
  {
    model: Students,
    as: "student",
    attributes: ["id", "fullName"],
    include: [
      {
        model: Files,
        as: "image",
        attributes: ["id", "path", "small_path"],
      },
    ],
  },
  {
    model: Workers,
    as: "worker",
    attributes: ["id", "fullName"],
    include: [
      {
        model: Files,
        as: "image",
        attributes: ["id", "path", "small_path"],
      },
    ],
  },
];
const checkUserData = (user) => {
  let data = user;
  delete data.password;

  if (data.teacher) {
    data.fullName = data.teacher.fullName;
    data.departments = data.teacher.heads?.map((row) => row.id);
    data.faculties = data.teacher.faculties?.map((row) => row.id);
    data.image = data.teacher.image;
  }
  delete data.teacher;

  if (data.student) {
    data.fullName = data.student.fullName;
    data.image = data.student.image;
  }
  delete data.student;

  if (data.worker) {
    data.fullName = data.worker.fullName;
    data.image = data.worker.image;
  }
  delete data.worker;

  return data;
};

exports.convert = catchAsync(async (req, res, next) => {
  const decoded = await verifyToken(req, res);
  if (decoded) {
    const currentUser = await Users.findByPk(decoded.id, {
      include: include,
      attributes: { exclude: ["password"] },
    });
    if (currentUser) {
      const userData = await currentUser.toJSON();
      req.user = checkUserData(userData);
    }
  }
  return next();
});
exports.protect = catchAsync(async (req, res, next) => {
  const decoded = await verifyToken(req, res);
  if (!decoded) {
    return next(
      new AppError("You are not logged in! Please log in to get access.", 401)
    );
  }

  const currentUser = await Users.findByPk(decoded.id, {
    attributes: { exclude: ["password"] },
    include,
  });

  if (!currentUser) {
    res.clearCookie("jwt", {
      httpOnly: true,
      secure: process.env.NODE_ENV !== "development",
      sameSite: "strict",
    });
    return next(
      new AppError(
        "The user belonging to this token does no longer exist.",
        401
      )
    );
  }

  await currentUser.update({ last_login: new Date() });
  const userData = await currentUser.toJSON();
  req.user = checkUserData(userData);

  return next();
});

exports.checkUserDegree = catchAsync(async (req, res, next) => {
  if (req.user.role === "admin") {
    req.departments = [];
    req.job = "admin";
    return next();
  }
  const user = await Users.findByPk(req.user.id, {
    include: [
      {
        model: Faculty,
        as: "faculties",
        attributes: ["id"],
        through: { attributes: [] },
      },
      {
        model: Department,
        as: "leadDepartments",
        attributes: ["id"],
        through: { attributes: [] },
      },
    ],
  });
  req.job = "teacher";

  if (user.faculties.length > 0) {
    const ids = user.faculties.map((row) => row.id);
    const departments = await Department.findAll({
      where: { facultyId: { [Op.in]: ids } },
    });
    req.departments = departments.map((row) => row.id);
    req.faculties = ids;
    req.job = "dean";
  } else if (user.leadDepartments.length > 0) {
    const departments = user.leadDepartments.map((row) => row.id);
    req.departments = departments;
    req.job = "head";
  }
  next();
});

exports.restrictTo =
  (...roles) =>
  async (req, res, next) => {
    if (roles.includes(req.user.role)) {
      return next();
    }

    return next(new AppError("You dont have permission", 403));
  };
