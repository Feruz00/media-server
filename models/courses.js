"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Courses extends Model {
    static associate(models) {
      Courses.hasMany(models.Media, {
        foreignKey: "courseId",
        as: "media",
      });

      Courses.belongsTo(models.Department, {
        foreignKey: "departmentId",
        as: "department",
      });

      Courses.belongsToMany(models.Teachers, {
        through: models.CourseUser,
        foreignKey: "courseId",
        otherKey: "teacherId",
        as: "teachers",
      });
    }
  }

  Courses.init(
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: { msg: "Course name cannot be empty." },
          len: {
            args: [3, 100],
            msg: "Course name must be between 3 and 100 characters.",
          },
        },
      },
      departmentId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          isInt: { msg: "Department ID must be a valid integer." },
          notNull: { msg: "Department is required." },
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
        validate: {
          len: {
            args: [0, 1000],
            msg: "Description can be up to 1000 characters.",
          },
        },
      },
    },
    {
      sequelize,
      modelName: "Courses",
      tableName: "tbl_courses",
      paranoid: true,
      validate: {
        async departmentExists() {
          if (this.departmentId) {
            const Department = sequelize.models.Department;
            const exists = await Department.findByPk(this.departmentId);
            if (!exists) {
              throw new Error("Selected department does not exist.");
            }
          }
        },
      },
    }
  );

  return Courses;
};
