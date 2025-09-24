const { catchAsync } = require("../utils/catchAsync");
const {
  Users,
  Students,
  Teachers,
  Workers,
  Files,
  Department,
  Faculty,
  sequelize,
} = require("../models");
const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");
const AppError = require("../errors/app-error");
const { compare, toHash } = require("../utils/passwords");
const { Op } = require("sequelize");
const { createPasswordToken, generateToken } = require("../utils/tokens");

const sendSMS = async (phoneNumber, message) => {
  console.log(`Sending SMS to ${phoneNumber}: ${message}`);
};

const rateLimit = require("express-rate-limit");

// Rate limiter for signup and resend code
const signupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 signup requests per window
  message:
    "Too many signup attempts from this IP, please try again after 15 minutes",
});

const resendCodeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Limit each IP to 3 resend requests per window
  message:
    "Too many resend attempts from this IP, please try again after 1 hour",
});

const verifyCodeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 7, // Limit each IP to 3 resend requests per window
  message:
    "Too many resend attempts from this IP, please try again after 1 hour",
});

const signup = catchAsync(async (req, res, next) => {
  const transaction = await sequelize.transaction();
  const {
    userType,
    fullName,
    username,
    phoneNumber,
    password,
    jobId,
    departmentId,
    year,
  } = req.body;

  // Validate required fields
  if (!userType || !fullName || !username || !phoneNumber || !password) {
    await transaction.rollback();
    return next(
      new AppError(
        "All required fields (userType, fullName, username, phoneNumber, password) must be provided",
        400
      )
    );
  }

  if (userType === "student" && !jobId) {
    await transaction.rollback();
    return next(new AppError("jobId is required for students", 400));
  }

  if (userType === "teacher" && !departmentId) {
    await transaction.rollback();
    return next(new AppError("departmentId is required for teachers", 400));
  }

  if (!["student", "teacher"].includes(userType)) {
    await transaction.rollback();
    return next(
      new AppError("userType must be either 'student' or 'teacher'", 400)
    );
  }

  if (year && (isNaN(year) || year < 2000 || year > 2025)) {
    await transaction.rollback();
    return next(
      new AppError("Year must be a number between 2000 and 2025", 400)
    );
  }

  const sanitizedUsername = username.trim().toLowerCase();
  const sanitizedPhoneNumber = phoneNumber.trim();

  // Check for existing user
  const existingUser = await Users.findOne({
    where: {
      [Op.or]: [
        { username: sanitizedUsername },
        { phoneNumber: sanitizedPhoneNumber },
      ],
    },
    transaction,
  });

  if (existingUser) {
    await transaction.rollback();
    if (existingUser.active) {
      return next(new AppError("Username or phone number already exists", 400));
    } else {
      return res.json({
        data: "confirm",
        user: { id: existingUser.id, username: existingUser.username },
      });
    }
  }

  const hashedPassword = await toHash(password);
  const { magicCode, resetToken, resetExpires } = createPasswordToken();

  try {
    let userData = {
      username: sanitizedUsername,
      phoneNumber: sanitizedPhoneNumber,
      password: hashedPassword,
      active: false,
      resetToken,
      resetExpires,
      registerMethod: "Ulgama özi registratsiýa boldy",
    };

    if (userType === "student") {
      const student = await Students.create(
        { fullName, jobId, year },
        { transaction }
      );
      userData.studentId = student.id;
    } else if (userType === "teacher") {
      const teacher = await Teachers.create(
        { fullName, departmentId, year },
        { transaction }
      );
      userData.teacherId = teacher.id;
    }

    const user = await Users.create(userData, { transaction });

    await sendSMS(
      sanitizedPhoneNumber,
      `Your verification code is: ${magicCode}`
    );

    await transaction.commit();

    return res.json({
      data: "confirm",
      user: { id: user.id, username: user.username },
      message: "Magic code sent to your phone number",
    });
  } catch (error) {
    await transaction.rollback();
    return next(new AppError(`Registration failed: ${error.message}`, 400));
  }
});

const resendCode = catchAsync(async (req, res, next) => {
  const { id } = req.body;

  if (!id) {
    return next(new AppError("ID is required", 400));
  }

  const user = await Users.findByPk(id);

  if (!user) {
    return next(new AppError("User not found", 404));
  }

  if (user.active) {
    return next(new AppError("Account already verified", 400));
  }

  // if (user.resetExpires < new Date()) {
  //   return next(new AppError("Verification code expired", 400));
  // }

  const { magicCode, resetToken, resetExpires } = createPasswordToken();

  await user.update({ resetToken, resetExpires });

  try {
    await sendSMS(
      user.phoneNumber,
      `Your new verification code is: ${magicCode}`
    );
    return res.json({
      message: "New verification code sent to your phone number",
    });
  } catch (error) {
    return next(new AppError("Cannot send message", 400));
  }
});

const verifyMagicCode = catchAsync(async (req, res, next) => {
  const { id, magicCode } = req.body;
  if (!id || !magicCode) {
    return next(new AppError("ID and verification code are required", 400));
  }

  const resetToken = generateToken(magicCode);

  const user = await Users.findOne({
    where: {
      id: id,
      resetToken: resetToken,
      resetExpires: {
        [Op.gte]: Date.now(),
      },
    },
  });

  if (!user) {
    return next(new AppError("User not found", 404));
  }

  if (user.active) {
    return next(new AppError("Account already verified", 400));
  }

  await user.update({ active: true, resetToken: null, resetExpires: null });

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: "24d",
  });

  res.cookie("jwt", token, {
    maxAge: 30 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  return res.json({
    message: "Account verified successfully",
  });
});

const currentUser = catchAsync(async (req, res, next) => {
  let user = await Users.findByPk(req.user.id, {
    include: [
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
    ],
  });

  if (!user) return next(new AppError("You dont logged in"));
  let data = await user.toJSON();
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

  return res.json({ data });
});

const login = catchAsync(async (req, res, next) => {
  const { username, password } = req.body;
  let user = await Users.findOne({
    where: {
      username: username,
    },

    include: [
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
    ],
  });

  if (!user) return next(new AppError("Incorrect username or password", 404));
  if (!user.active) return next(new AppError("Your account not active", 403));

  const passwordIsValid = await compare(user.password, password);
  if (!passwordIsValid) {
    return next(new AppError("Incorrect username or password ", 404));
  }
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: "24d",
  });

  res.cookie("jwt", token, {
    maxAge: 30 * 24 * 60 * 60 * 1000,

    httpOnly: true,
    secure: false,
  });
  user = user.toJSON();
  user.password = undefined;
  if (user.teacher) {
    user.fullName = user.teacher.fullName;
    user.departments = user.teacher.heads?.map((row) => row.id);
    user.faculties = user.teacher.faculties?.map((row) => row.id);
    user.image = user.teacher.image;
  }
  delete user.teacher;

  if (user.student) {
    user.fullName = user.student.fullName;
    user.image = user.student.image;
  }
  delete user.student;

  if (user.worker) {
    user.fullName = user.worker.fullName;
    user.image = user.worker.image;
  }
  delete user.worker;
  return res.status(200).json({
    data: user,
  });
});

const logout = catchAsync(async (req, res, next) => {
  res.clearCookie("jwt", {
    httpOnly: true,
    secure: req.secure || false,
  });
  return res.status(200).json({ status: "success" });
});

const update = catchAsync(async (req, res, next) => {
  const { oldpassword, newpassword, ...others } = req.body;

  const user = await Users.findByPk(req.user.id);

  const passwordIsValid = await compare(user.password, oldpassword);

  if (!passwordIsValid) {
    return next(new AppError("Incorrect password ", 404));
  }

  const hashedPassword = await toHash(newpassword);

  await user.update({ ...others, password: hashedPassword });

  return res.json({});
});

const changePassword = catchAsync(async (req, res, next) => {});

module.exports = {
  currentUser,
  login,
  logout,
  update,
  changePassword,
  signup,
  resendCode,
  verifyMagicCode,
  signupLimiter,
  resendCodeLimiter,
  verifyCodeLimiter,
};
