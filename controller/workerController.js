const { catchAsync } = require("../utils/catchAsync");
const { Workers, Users, Files } = require("../models");
const AppError = require("../errors/app-error");
const { Op } = require("sequelize");
const { toHash } = require("../utils/passwords");

// CREATE
exports.createWorker = catchAsync(async (req, res, next) => {
  const {
    fullName,
    jobName,
    username,
    password,
    imageId,
    role = "user",
    active,
    phoneNumber,
  } = req.body;

  if (!fullName || fullName.length < 4)
    return next(new AppError("Full name must be at least 4 characters", 400));

  if (!username || !password)
    return next(new AppError("Username and password are required", 400));

  const existingUser = await Users.findOne({
    where: {
      [Op.or]: [{ username }, { phoneNumber }],
    },
  });
  if (existingUser) return next(new AppError("Username already taken", 400));

  const worker = await Workers.create({ fullName, jobName });

  if (imageId) {
    const image = await Files.findByPk(imageId);
    if (!image) return next(new AppError("Invalid image ID", 400));
    await worker.setImage(image);
  }

  const hashedPassword = await toHash(password);
  const user = await Users.create({
    username,
    password: hashedPassword,
    role,
    workerId: worker.id,
    active,
    phoneNumber,
    registerMethod: "Admin tarapyndan döredildi",
  });

  res.status(201).json({ status: "success", data: { worker, user } });
});

// UPDATE
exports.updateWorker = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const {
    fullName,
    jobName,
    username,
    password,
    imageId,
    active,
    role,
    phoneNumber,
  } = req.body;

  const worker = await Workers.findByPk(id);
  if (!worker) return next(new AppError("Worker not found", 404));

  const user = await Users.findOne({ where: { workerId: id } });
  if (!user) return next(new AppError("Related user not found", 404));

  if (username && username !== user.username) {
    const exists = await Users.findOne({ where: { username } });
    if (exists && exists.id !== user.id)
      return next(new AppError("Username already taken", 400));
    user.username = username;
  }

  if (phoneNumber && phoneNumber !== user.phoneNumber) {
    const exists = await Users.findOne({ where: { phoneNumber } });
    if (exists && exists.id !== user.id)
      return next(new AppError("Username already taken", 400));
    user.phoneNumber = phoneNumber;
  }

  if (password) {
    user.password = await toHash(password);
  }
  if (role) {
    user.role = role;
  }
  user.active = active;

  await user.save();

  worker.fullName = fullName || worker.fullName;
  worker.jobName = jobName || worker.jobName;
  await worker.save();

  if (imageId) {
    const image = await Files.findByPk(imageId);
    if (!image) return next(new AppError("Invalid image ID", 400));
    await worker.setImage(image);
  }

  res.status(200).json({ status: "success", data: { worker, user } });
});

// GET ONE
exports.getWorker = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const worker = await Workers.findByPk(id, {
    include: [
      {
        model: Users,
        as: "user",
        attributes: ["id", "username", "active", "role", "phoneNumber"],
      },
      { model: Files, as: "image", attributes: ["id", "path", "small_path"] },
    ],
  });

  if (!worker) return next(new AppError("Worker not found", 404));

  res.status(200).json({ status: "success", data: worker });
});

// GET ALL
exports.getWorkers = catchAsync(async (req, res, next) => {
  const { page, limit, sort, order, fullName, active } = req.query;

  const queryOptions = {
    where: {},
    order: [["id", "desc"]],
  };

  if (fullName) {
    queryOptions.where.fullName = { [Op.like]: `%${fullName}%` };
  }
  if (active) {
    const isActive = active === "true";
    const ids = await Users.findAll({
      where: { active: isActive, workerId: { [Op.ne]: null } },
    });

    queryOptions.where.id = {
      [Op.in]: ids.map((row) => row.workerId),
    };
  }
  if (page && limit) {
    const p = parseInt(page);
    const l = parseInt(limit);
    queryOptions.offset = (p - 1) * l;
    queryOptions.limit = l;
  }

  if (sort && order) {
    queryOptions.order = [[sort, order]];
  }
  const { count, rows } = await Workers.findAndCountAll({
    ...queryOptions,
    include: [
      {
        model: Users,
        as: "user",
        attributes: ["id", "username", "active", "role", "last_login"],
      },
      { model: Files, as: "image", attributes: ["id", "path", "small_path"] },
    ],
  });

  res.status(200).json({ status: "success", count, data: rows });
});

// DELETE ONE (soft delete)
exports.deleteWorker = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const worker = await Workers.findByPk(id);
  if (!worker) return next(new AppError("Worker not found", 404));

  const user = await Users.findOne({ where: { workerId: id } });

  if (user) await user.destroy();
  await worker.destroy();

  res.status(204).json({ status: "success", data: null });
});

// BULK DELETE
exports.deleteWorkers = catchAsync(async (req, res, next) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0)
    return next(new AppError("Provide valid array of IDs", 400));

  const count = await Workers.destroy({
    where: { id: { [Op.in]: ids } },
  });

  res.status(200).json({
    status: "success",
    message: `${count} workers deleted`,
  });
});

// RESTORE
exports.restoreWorker = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const worker = await Workers.findByPk(id, { paranoid: false });

  if (!worker) return next(new AppError("Worker not found", 404));
  if (!worker.deletedAt)
    return next(new AppError("Worker is not deleted", 400));

  await worker.restore();

  res.status(200).json({ status: "success", data: { worker } });
});

// PERMANENT DELETE
exports.permanentlyDeleteWorker = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const worker = await Workers.findByPk(id, { paranoid: false });
  if (!worker) return next(new AppError("Worker not found", 404));

  await worker.destroy({ force: true });

  res.status(204).json({ status: "success", data: null });
});

// PERMANENT BULK DELETE
exports.permanentlyDeleteWorkers = catchAsync(async (req, res, next) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0)
    return next(new AppError("Provide valid array of IDs", 400));

  const count = await Workers.destroy({
    where: { id: { [Op.in]: ids } },
    force: true,
  });

  res.status(200).json({
    status: "success",
    message: `${count} workers permanently deleted`,
  });
});
