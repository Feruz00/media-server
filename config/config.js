// const { Op } = require("sequelize");

require("dotenv").config(); // Load environment variables

module.exports = {
  development: {
    username: process.env.DB_USERNAME || "root",
    password: process.env.DB_PASSWORD || "Password",
    database: process.env.DB_DATABASE || "mediadb",
    host: process.env.DB_HOST || "localhost",
    // operatorsAliases: Op.Aliases,
    // port: process.env.MYSQLDB_LOCAL_PORT || 3306,
    dialect: "mysql",
    logging: false,
  },
  test: {
    username: process.env.DB_USERNAME || "root",
    password: process.env.DB_PASSWORD || null,
    database: process.env.DB_DATABASE || "database_test",
    host: process.env.DB_HOST || "127.0.0.1",
    dialect: process.env.DB_DIALECT || "mysql",
  },
  production: {
    username: process.env.DB_USERNAME || "root",
    password: process.env.DB_PASSWORD || null,
    database: process.env.DB_DATABASE || "database_production",
    host: process.env.DB_HOST || "127.0.0.1",
    dialect: process.env.DB_DIALECT || "mysql",
  },
};
