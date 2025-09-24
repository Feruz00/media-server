"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Department extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Department.belongsToMany(models.Teachers, {
        through: models.DepartmentToLead, // Junction table
        foreignKey: "departmentId",
        otherKey: "teacherId",
        as: "leads",
      });
      Department.hasMany(models.Teachers, {
        foreignKey: "departmentId",
        as: "teachers",
      });
      Department.belongsTo(models.Faculty, {
        foreignKey: "facultyId",
        as: "faculty",
      });

      Department.hasMany(models.Courses, {
        foreignKey: "departmentId",
        as: "courses",
      });
    }
  }
  Department.init(
    {
      name: DataTypes.STRING,
      description: DataTypes.STRING,
      facultyId: DataTypes.INTEGER,
    },

    {
      sequelize,
      tableName: "tbl_departments",
      paranoid: true,
      modelName: "Department",
      hooks: {
        async beforeDestroy(department, options) {
          const courses = await department.getCourses();
          for (const course of courses) {
            await course.destroy({
              ...options,

              user: options.user,
              individualHooks: true,
            });
          }
        },

        async afterDestroy(department, options) {
          if (options.force) {
            const courses = await department.getCourses();
            for (const course of courses) {
              await course.destroy({ force: true, individualHooks: true });
            }
          }
        },
      },
    }
  );
  return Department;
};
