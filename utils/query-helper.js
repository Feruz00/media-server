const dayjs = require("dayjs");
const { Op } = require("sequelize");

const queryHelper = ({ query = {}, filteredColumns = [] }) => {
  const {
    page,
    limit,
    sort,
    order,
    isDeleted = false,
    startDate,
    endDate,
    ...others
  } = query;

  const parsedPage = parseInt(page) || 1;
  const parsedLimit = parseInt(limit) || 10;
  const options = {
    where: {},

    distinct: true,
    order: [["id", "desc"]],
  };
  if (page && limit) {
    options.offset = (parsedPage - 1) * parsedLimit;
    options.limit = parsedLimit;
  }
  if (startDate && endDate) {
    options.where.createdAt = {
      [Op.between]: [
        dayjs(startDate).startOf("day").toDate(),
        dayjs(endDate).endOf("day").toDate(),
      ],
    };
  }
  if (query.hasOwnProperty("isDeleted")) {
    if (isDeleted) {
      options.where.deletedAt = { [Op.ne]: null };
      options.paranoid = false;
    } else {
      options.where.deletedAt = null;
    }
  }
  if (sort && order) {
    options.order = [[sort, order]];
  }

  if (filteredColumns.length > 0) {
    filteredColumns.forEach((col) => {
      if (others[col] && others[col].length > 0) {
        options.where[col] = {
          [Op.in]: others[col].split(","),
        };
      }
    });
  }
  Object.keys(others).forEach((key) => {
    if (
      !filteredColumns.includes(key) &&
      typeof others[key] === "string" &&
      others[key].length > 0
    ) {
      console.log("search", key, others[key]);
      // console.log("icin")
      options.where[key] = { [Op.like]: `%${others[key]}%` };
    }
  });
  // console.log(options);
  return options;
};

module.exports = { queryHelper };
