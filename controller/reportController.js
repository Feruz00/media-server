const { catchAsync } = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const {
  Users,
  Faculty,
  Department,
  Files,
  Teachers,

  Students,
  Workers,
  DepartmentToLead,
  FacultyToLead,
  Media,
  Jobs,
  Views,
  Comments,
} = require("../models");
const dayjs = require("dayjs");
const { Op, literal, fn, col } = require("sequelize");
const customParseFormat = require("dayjs/plugin/customParseFormat"); // 👈 add this
dayjs.extend(customParseFormat);
exports.getTeacherUploadedCount = catchAsync(async (req, res, next) => {
  let { page, limit, startDate, endDate, departmentIds, sort, order } =
    req.query;

  // 1. Permission check
  if (req.user.role === "user") {
    return next(
      new AppError("You don't have permission to access this page", 401)
    );
  }

  // 2. Get department IDs based on user's faculties and departments
  let departments = [];
  let isHaveDepartment = false;

  if (req.user.faculties) {
    const data = await Department.findAll({
      where: {
        facultyId: req.user.faculties,
      },
    });
    data.forEach((d) => departments.push(d.id));
    isHaveDepartment = true;
  }

  if (req.user.departments) {
    isHaveDepartment = true;
    req.user.departments.forEach((d) => departments.push(d));
  }

  if (isHaveDepartment && !departments.length) {
    return res.json({ data: [], count: 0 });
  }
  if (departmentIds) {
    let ids = departmentIds.split(",").map(Number).filter(Boolean);
    if (departments.length === 0) departments = ids;
    else departments = departments.filter((id) => ids.includes(id));

    if (!departments.length) return res.json({ data: [], count: 0 });
  }
  // 3. Build query options
  const queryOptions = {
    where: {},
    order: [["id", "DESC"]],

    include: [
      {
        model: Files,
        as: "image",
        attributes: ["id", "path", "small_path"],
      },
      {
        model: Department,
        as: "department",
        attributes: ["id", "name"],
      },
    ],
  };

  if (departments.length) {
    queryOptions.where.departmentId = departments;
  }

  if (page && limit) {
    page = parseInt(page);
    limit = parseInt(limit);
    queryOptions.offset = (page - 1) * limit;
    queryOptions.limit = limit;
  }

  // 4. Fetch teacher records
  const { rows, count } = await Teachers.findAndCountAll(queryOptions);
  const teachers = rows.map((row) => row.toJSON());

  const mediaQuery = {};
  if (startDate && dayjs(startDate, "DD-MM-YYYY").isValid()) {
    mediaQuery.createdAt = {
      ...mediaQuery.createdAt,
      [Op.gte]: dayjs(startDate, "DD-MM-YYYY").startOf("day").toDate(),
    };
  }

  if (endDate && dayjs(endDate, "DD-MM-YYYY").isValid()) {
    mediaQuery.createdAt = {
      ...mediaQuery.createdAt,
      [Op.lte]: dayjs(endDate, "DD-MM-YYYY").endOf("day").toDate(),
    };
  }
  // 5. Add upload count to each teacher
  for (const teacher of teachers) {
    teacher.count = await Media.count({
      where: {
        teacherId: teacher.id,
        ...mediaQuery,
      },
    });
  }

  // 6. Send response
  return res.json({ count, data: teachers });
});

exports.getStudentViewedCount = catchAsync(async (req, res, next) => {
  const {
    page = 1,
    limit = 10,
    facultyIds,
    jobIds,
    percentage,
    startDate,
    endDate,
    sort,
    order,
    year,
  } = req.query;

  if (req.user.role === "user")
    return next(
      new AppError("You don't have permission to access this page!", 400)
    );

  let faculties = [];
  let isHaveFaculties = false;

  if (req.user.faculties) {
    isHaveFaculties = true;
    faculties = req.user.faculties;
  }
  if (facultyIds) {
    let ids = facultyIds.split(",").map(Number).filter(Boolean);
    faculties = faculties.length
      ? faculties.filter((id) => ids.includes(id))
      : ids;
  }
  if (isHaveFaculties && !faculties.length) {
    return res.json({ data: [], count: 0 });
  }

  let jobIdsArray = jobIds ? jobIds.split(",").map(Number).filter(Boolean) : [];

  const facultyQuery = {};
  if (faculties.length) {
    facultyQuery.facultyId = faculties;
  }
  if (jobIdsArray.length) {
    facultyQuery.id = jobIdsArray;
  }

  const jobs = await Jobs.findAll({
    where: facultyQuery,
  });
  jobIdsArray = jobs.map((row) => row.id);

  const mediaQuery = {};
  if (startDate && dayjs(startDate, "DD-MM-YYYY").isValid()) {
    mediaQuery.createdAt = {
      ...mediaQuery.createdAt,
      [Op.gte]: dayjs(startDate, "DD-MM-YYYY").startOf("day").toDate(),
    };
  }
  if (endDate && dayjs(endDate, "DD-MM-YYYY").isValid()) {
    mediaQuery.createdAt = {
      ...mediaQuery.createdAt,
      [Op.lte]: dayjs(endDate, "DD-MM-YYYY").endOf("day").toDate(),
    };
  }

  const per = percentage && Number(percentage) ? Number(percentage) : 60;

  const queryOptions = {
    attributes: [
      "id",
      "fullName",
      "year",

      [fn("COUNT", fn("DISTINCT", col("user.views.id"))), "count"],
      [fn("COUNT", fn("DISTINCT", col("user.comments.id"))), "comment"],
    ],
    where: {
      jobId: jobIdsArray,
      ...(year && { year: year.split(",").map(Number).filter(Boolean) }),
    },
    include: [
      {
        model: Files,
        as: "image",
        attributes: ["id", "path", "small_path"],
      },
      {
        model: Jobs,
        as: "job",
        attributes: ["id", "name"],
      },
      {
        model: Users,
        as: "user",
        attributes: ["id"],
        include: [
          {
            model: Views,
            as: "views",
            attributes: [],
            where: {
              ...mediaQuery,
              watchedDuration: {
                [Op.gte]: literal(`(${per} / 100.0 * totalDuration)`),
              },
            },
            required: false,
          },
          {
            model: Comments,
            as: "comments",
            attributes: [],
            where: mediaQuery,
            required: false,
          },
        ],
      },
    ],
    group: ["Students.id", "image.id", "job.id", "user.id"],
    order:
      sort &&
      ["year", "fullName", "count", "comment"].includes(sort) &&
      order &&
      ["asc", "desc"].includes(order)
        ? sort === "count"
          ? [[literal("count"), order.toUpperCase()]]
          : sort === "comment"
          ? [[literal("comment"), order.toUpperCase()]]
          : [[sort, order.toUpperCase()]]
        : [["id", "DESC"]],
    subQuery: false,
  };

  if (page && limit) {
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);
    queryOptions.offset = (parsedPage - 1) * parsedLimit;
    queryOptions.limit = parsedLimit;
  }

  const { count, rows } = await Students.findAndCountAll(queryOptions);
  const students = rows.map((row) => {
    const json = row.toJSON();
    return {
      id: json.id,
      fullName: json.fullName,
      year: json.year,
      count: parseInt(json.count) || 0,

      comment: parseInt(json.comment) || 0,
      image: json.image,
      job: json.job,
      user: json.user,
    };
  });

  return res.json({
    count: Array.isArray(count) ? count.length : count,
    data: students,
  });
});
