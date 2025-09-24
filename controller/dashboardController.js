const { catchAsync } = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const {
  Users,
  Faculty,
  Feedback,
  Views,
  Comments,
  Students,
  Jobs,
  Media,
  Department,
  Teachers,
} = require("../models");
const { Op, fn, col, literal } = require("sequelize");
const dayjs = require("dayjs");
const customParseFormat = require("dayjs/plugin/customParseFormat");
dayjs.extend(customParseFormat);

exports.getDashboardData = catchAsync(async (req, res, next) => {
  const { startDate, endDate } = req.query;

  if (req.user.role === "user") {
    return next(
      new AppError("You don't have permission to access this page!", 403)
    );
  }

  const query = {};
  if (startDate && dayjs(startDate, "DD-MM-YYYY").isValid()) {
    query.createdAt = {
      [Op.gte]: dayjs(startDate, "DD-MM-YYYY").startOf("day").toDate(),
    };
  }
  if (endDate && dayjs(endDate, "DD-MM-YYYY").isValid()) {
    query.createdAt = {
      ...query.createdAt,
      [Op.lte]: dayjs(endDate, "DD-MM-YYYY").endOf("day").toDate(),
    };
  }

  const facultyQuery =
    req.user.role === "superadmin" ? {} : { id: req.user.faculties || [] };

  const totalUsers = await Users.count({ paranoid: false });
  const totalMediaCount = await Media.count({ where: query });
  const totalCommentCount = await Comments.count({ where: query });
  const totalViewsCount = await Views.count({ where: query });
  const totalFeedbackCount = await Feedback.count({ where: query });

  const viewsByFaculty = await Faculty.findAll({
    where: facultyQuery,
    attributes: [
      "id",
      "name",
      [
        fn("COUNT", fn("DISTINCT", col("jobs.students.user.views.id"))),
        "viewCount",
      ],
    ],
    include: [
      {
        model: Jobs,
        as: "jobs",
        attributes: [],
        required: false,
        include: [
          {
            model: Students,
            as: "students",
            attributes: [],
            required: false,
            include: [
              {
                model: Users,
                as: "user",
                attributes: [],
                required: false,
                include: [
                  {
                    model: Views,
                    as: "views",
                    attributes: [],
                    where: query,
                    required: false,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    group: ["Faculty.id"],
    order: [["name", "ASC"]],
  });

  const feedbackByDate = await Feedback.findAll({
    attributes: [
      [fn("DATE_FORMAT", col("createdAt"), "%Y-%m-%d"), "date"],
      [fn("COUNT", col("id")), "count"],
    ],
    where: query,
    group: [fn("DATE_FORMAT", col("createdAt"), "%Y-%m-%d")],
    order: [[literal("date"), "ASC"]],
  });

  const dailyUserViewingMedia = await Views.findAll({
    attributes: [
      [fn("DATE_FORMAT", col("createdAt"), "%Y-%m-%d"), "date"],
      [fn("COUNT", col("id")), "count"],
    ],
    where: query,
    group: [fn("DATE_FORMAT", col("createdAt"), "%Y-%m-%d")],
    order: [[literal("date"), "ASC"]],
  });
  const dailyMediaUploads = await Media.findAll({
    attributes: [
      [fn("DATE_FORMAT", col("createdAt"), "%Y-%m-%d"), "date"],
      [fn("COUNT", col("id")), "count"],
    ],
    where: query,
    group: [fn("DATE_FORMAT", col("createdAt"), "%Y-%m-%d")],
    order: [[literal("date"), "ASC"]],
  });

  const uploadCountByDepartment = await Department.findAll({
    where: facultyQuery,
    attributes: [
      "id",
      "name",
      [fn("COUNT", fn("DISTINCT", col("teachers.media.id"))), "uploadCount"],
    ],
    include: [
      {
        model: Teachers,
        as: "teachers",
        attributes: [],
        required: false,
        include: [
          {
            model: Media,
            as: "media",
            attributes: [],
            where: query,
            required: false,
          },
        ],
      },
    ],
    group: ["Department.id"],
    order: [["name", "ASC"]],
  });

  const response = {
    status: "success",
    data: {
      summary: {
        totalUsers,
        totalMediaCount,
        totalCommentCount,
        totalViewsCount,
        totalFeedbackCount,
      },
      charts: {
        viewsByFaculty: viewsByFaculty.map((f) => ({
          id: f.id,
          name: f.name || "Unknown",
          viewCount: parseInt(f.get("viewCount")) || 0,
        })),
        feedbackByDate: feedbackByDate.map((f) => ({
          date: f.get("date") || "Unknown",
          count: parseInt(f.get("count")) || 0,
        })),
        dailyUserViewingMedia: dailyUserViewingMedia.map((v) => ({
          date: v.get("date") || "Unknown",
          count: parseInt(v.get("count")) || 0,
        })),
        uploadCountByDepartment: uploadCountByDepartment.map((d) => ({
          id: d.id,
          name: d.name || "Unknown",
          uploadCount: parseInt(d.get("uploadCount")) || 0,
        })),
        dailyMediaUploads: dailyMediaUploads.map((m) => ({
          date: m.get("date") || "Unknown",
          count: parseInt(m.get("count")) || 0,
        })),
      },
    },
  };

  res.status(200).json(response);
});
