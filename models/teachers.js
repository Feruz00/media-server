"use strict";
const { Model } = require("sequelize");
const { removeFile } = require("../utils/remove-file");

module.exports = (sequelize, DataTypes) => {
  class Teachers extends Model {
    static associate(models) {
      Teachers.belongsToMany(models.Faculty, {
        through: models.FacultyToLead,
        foreignKey: "teacherId",
        otherKey: "facultyId",
        as: "faculties",
      });

      Teachers.belongsToMany(models.Department, {
        through: models.DepartmentToLead,
        foreignKey: "teacherId",
        otherKey: "departmentId",
        as: "heads",
      });

      Teachers.belongsTo(models.Department, {
        foreignKey: "departmentId",
        as: "department",
      });
      Teachers.hasOne(models.Users, {
        foreignKey: "teacherId",
        as: "user",
      });

      Teachers.hasOne(models.Files, {
        foreignKey: "teacherId",
        as: "image",
      });

      Teachers.belongsToMany(models.Courses, {
        through: models.CourseUser,
        foreignKey: "teacherId",
        otherKey: "courseId",
        as: "courses",
      });

      Teachers.hasMany(models.Media, {
        foreignKey: "teacherId",
        as: "media",
      });
    }
  }

  Teachers.init(
    {
      fullName: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: {
            msg: "Full name is required",
          },
          len: {
            args: [4, 50],
            msg: "Full name must be between 4 and 50 characters",
          },
        },
      },

      year: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      departmentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          isInt: {
            msg: "Department ID must be an integer",
          },
        },
      },

      jobName: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Teachers",
      tableName: "tbl_teachers",
      paranoid: true,
    }
  );

  return Teachers;
};
