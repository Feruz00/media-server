"use strict";
const { Model } = require("sequelize");
const { removeFile } = require("../utils/remove-file");

module.exports = (sequelize, DataTypes) => {
  class Students extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Students.belongsTo(models.Jobs, {
        foreignKey: "jobId",
        as: "job",
      });
      Students.hasOne(models.Files, {
        foreignKey: "studentId",
        as: "image",
      });

      Students.hasOne(models.Users, {
        foreignKey: "studentId",
        as: "user",
      });
    }
  }

  Students.init(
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

      jobId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          isInt: {
            msg: "Group ID must be an integer",
          },
        },
      },
    },
    {
      sequelize,
      modelName: "Students",
      tableName: "tbl_students",
      paranoid: true, // Enable soft deletes
    }
  );

  return Students;
};
