"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class DepartmentToLead extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  DepartmentToLead.init(
    {
      departmentId: DataTypes.INTEGER,
      teacherId: DataTypes.INTEGER,
      // jobName: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "DepartmentToLead",
      tableName: "tbl_department_to_leads",
    }
  );
  return DepartmentToLead;
};
