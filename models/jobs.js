"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Jobs extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Jobs.belongsTo(models.Faculty, {
        foreignKey: "facultyId",
        as: "faculty",
      });
      Jobs.hasMany(models.Students, {
        foreignKey: "jobId",
        as: "students",
      });
    }
  }
  Jobs.init(
    {
      name: DataTypes.STRING,
      description: DataTypes.STRING,
      facultyId: DataTypes.INTEGER,
    },
    {
      sequelize,
      modelName: "Jobs",
      tableName: "tbl_jobs",
      paranoid: true,
    }
  );
  return Jobs;
};
