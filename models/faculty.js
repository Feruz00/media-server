"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Faculty extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Faculty.belongsToMany(models.Teachers, {
        through: models.FacultyToLead, // Junction table
        foreignKey: "facultyId",
        otherKey: "teacherId",
        as: "leads",
      });

      Faculty.hasMany(models.Department, {
        foreignKey: "facultyId",
        as: "departments",
      });

      Faculty.hasMany(models.Jobs, {
        foreignKey: "facultyId",
        as: "jobs",
      });
    }
  }
  Faculty.init(
    {
      name: DataTypes.STRING,
      description: DataTypes.STRING,
    },
    {
      sequelize,
      tableName: "tbl_faculties",
      modelName: "Faculty",
      paranoid: true,
      hooks: {
        async beforeDestroy(faculty, options) {
          const departments = await faculty.getDepartments();
          for (const department of departments) {
            await department.destroy({
              ...options,
              user: options.user,
              individualHooks: true,
            });
          }
          const jobs = await faculty.getJobs();
          for (const job of jobs) {
            await job.destroy({
              force: options.force,
              user: options.user,
              individualHooks: true,
            });
          }

          if (options.user) {
            faculty.deleted_username = options.user.username;
          } else {
            faculty.deleted_username = "Administratsiya tarapyndan pozulma";
          }
        },

        async afterDestroy(faculty, options) {
          if (options.force) {
            const departments = await faculty.getDepartments();
            for (const department of departments) {
              await department.destroy({ force: true, individualHooks: true });
            }
          }
        },
      },
    }
  );
  return Faculty;
};
