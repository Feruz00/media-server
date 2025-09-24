"use strict";
const { Model } = require("sequelize");
const { removeFile } = require("../utils/remove-file");

module.exports = (sequelize, DataTypes) => {
  class Users extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Users.belongsTo(models.Students, {
        foreignKey: "studentId",
        as: "student",
      });
      Users.belongsTo(models.Teachers, {
        foreignKey: "teacherId",
        as: "teacher",
      });
      Users.belongsTo(models.Workers, {
        foreignKey: "workerId",
        as: "worker",
      });
      Users.hasMany(models.Views, {
        foreignKey: "userId",
        as: "views",
      });
      Users.hasMany(models.Comments, {
        foreignKey: "userId",
        as: "comments",
      });
    }
  }

  Users.init(
    {
      username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: {
            msg: "Username is required",
          },
          len: {
            args: [4, 20],
            msg: "Username must be between 4 and 20 characters",
          },
        },
      },
      phoneNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: {
            msg: "Phone number is required",
          },
          is: {
            args: /^\+?[0-9]{9,15}$/,
            msg: "Phone number must be valid",
          },
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      active: {
        type: DataTypes.BOOLEAN, // Enum for role
        defaultValue: true,
      },
      role: {
        type: DataTypes.ENUM("superadmin", "admin", "user"),
        allowNull: false,
        validate: {
          isIn: {
            args: [["superadmin", "admin", "user"]],
            msg: "Role must be one of 'superadmin', 'admin', or 'user'",
          },
        },
        defaultValue: "user",
      },
      teacherId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          isInt: {
            msg: "Department ID must be an integer",
          },
        },
      },
      studentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          isInt: {
            msg: "Group ID must be an integer",
          },
        },
      },
      workerId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          isInt: {
            msg: "Group ID must be an integer",
          },
        },
      },

      last_login: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      resetToken: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      resetExpires: {
        allowNull: true,
        type: DataTypes.DATE,
      },
      registerMethod: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: "",
        validate: {
          len: {
            args: [0, 50],
            msg: "Register method must be up to 50 characters",
          },
        },
      },
    },
    {
      sequelize,
      modelName: "Users",
      tableName: "tbl_users",
      paranoid: true,
    }
  );

  return Users;
};
