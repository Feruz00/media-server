"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Files extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Files.belongsTo(models.Teachers, {
        foreignKey: "teacherId",
        as: "teacher",
      });
      Files.belongsTo(models.Students, {
        foreignKey: "studentId",
        as: "student",
      });
      Files.belongsTo(models.Users, {
        foreignKey: "userId",
        as: "user",
      });
      Files.belongsTo(models.Category, {
        foreignKey: "categoryId",
        as: "category",
      });
      Files.belongsTo(models.SubCategory, {
        foreignKey: "subcategoryId",
        as: "subcategory",
      });
      Files.belongsTo(models.Media, {
        foreignKey: "mediaId",
        as: "media",
      });

      Files.belongsTo(models.Workers, {
        foreignKey: "workerId",
        as: "worker",
      });

      Files.belongsTo(models.Courses, {
        foreignKey: "courseId",
        as: "course",
      });
    }
  }
  Files.init(
    {
      path: DataTypes.STRING,
      small_path: {
        type: DataTypes.STRING,
      },
      originalName: DataTypes.STRING,
      mimetype: DataTypes.STRING,
      size: DataTypes.INTEGER,
      categoryId: DataTypes.INTEGER,
      subcategoryId: DataTypes.INTEGER,
      studentId: DataTypes.INTEGER,
      teacherId: DataTypes.INTEGER,
      userId: DataTypes.INTEGER,
      mediaId: DataTypes.INTEGER,
      courseId: DataTypes.INTEGER,
      workerId: DataTypes.INTEGER,
      screen: DataTypes.STRING,
      screen_small: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Files",
      tableName: "tbl_files",
      paranoid: true,
    }
  );
  return Files;
};
