const { catchAsync } = require("../utils/catchAsync");
const {
  Comments,
  Media,
  Users,
  Students,
  Teachers,
  Workers,
  Files,
} = require("../models");
const AppError = require("../errors/app-error");

const createComment = catchAsync(async (req, res, next) => {
  const { mediaId, text, parentId } = req.body;
  const comment = await Comments.create({
    mediaId,
    text,
    parentId,
    userId: req.user.id,
  });
  const data = await Comments.findOne({
    where: {
      id: comment.id,
    },
    include: [
      {
        model: Users,
        as: "user",
        attributes: ["id"],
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
      },
      {
        model: Comments,
        as: "children",
        attributes: ["id"],
      },
    ],
  });
  const result = await data.toJSON();

  let user = result.user;
  delete user.password;
  if (user.teacher) {
    user.fullName = user.teacher.fullName;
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

  result.user = user;
  result.replyCount = result.children.length;

  res.json(result);
});

const getMediaComments = catchAsync(async (req, res, next) => {
  const { mediaId } = req.params;

  const { page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  const { rows, count } = await Comments.findAndCountAll({
    where: { mediaId, parentId: null },
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [["createdAt", "DESC"]],
  });

  const ids = await rows.map((row) => row.id);
  const data = await Comments.findAll({
    where: { id: ids },
    order: [["createdAt", "DESC"]],
    include: [
      {
        model: Users,
        as: "user",
        attributes: ["id"],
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
      },
      {
        model: Comments,
        as: "children",
        attributes: ["id"],
      },
    ],
  });
  const result = await data
    .map((row) => row.toJSON())
    .map((row) => {
      let user = row.user;
      delete user.password;
      if (user.teacher) {
        user.fullName = user.teacher.fullName;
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

      return {
        ...row,
        user,
        replyCount: row.children.length,
      };
    });
  res.json({
    count: count,
    data: result,
  });
});

const getCommentReplies = catchAsync(async (req, res, next) => {
  const { commentId } = req.params;
  const { page = 1, limit = 5 } = req.query;
  const offset = (page - 1) * limit;

  const data = await Comments.findAndCountAll({
    where: { parentId: commentId },
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [["createdAt", "ASC"]],
    include: [
      {
        model: Users,
        as: "user",
        attributes: ["id"],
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
      },
      {
        model: Comments,
        as: "children",
        attributes: ["id"],
      },
    ],
  });

  const result = await data.rows
    .map((row) => row.toJSON())
    .map((row) => {
      let user = row.user;
      delete user.password;
      if (user.teacher) {
        user.fullName = user.teacher.fullName;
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

      return {
        ...row,
        user,
        replyCount: row.children.length,
      };
    });

  res.json({
    count: data.count,
    data: result,
  });
});
const deleteComment = catchAsync(async (req, res, next) => {
  const comment = await Comments.findByPk(req.params.id);
  if (!comment) return next(new AppError("Comment not found", 404));
  await comment.destroy();
  return res.json();
});

module.exports = {
  getMediaComments,
  getCommentReplies,
  createComment,
  deleteComment,
};
