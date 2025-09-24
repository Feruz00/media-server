"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Workers extends Model {
    static associate(models) {
      Workers.hasOne(models.Users, {
        foreignKey: "workerId",
        as: "user",
      });

      Workers.hasOne(models.Files, {
        foreignKey: "workerId",
        as: "image",
      });
    }
  }

  Workers.init(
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

      jobName: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Workers",
      tableName: "tbl_workers",
      paranoid: true,
    }
  );

  return Workers;
};
