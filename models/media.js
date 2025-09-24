"use strict";
const { Model } = require("sequelize");
const { removeFile } = require("../utils/remove-file");

module.exports = (sequelize, DataTypes) => {
  class Media extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Media.belongsTo(models.Teachers, {
        foreignKey: "teacherId",
        as: "teacher",
      });

      Media.belongsTo(models.Courses, {
        foreignKey: "courseId",
        as: "course",
      });
      Media.hasOne(models.Files, {
        foreignKey: "mediaId",
        as: "file",
      });
      Media.hasMany(models.Like, {
        as: "likes",
        foreignKey: "mediaId",
      });

      Media.belongsTo(models.Category, {
        foreignKey: "categoryId",
        as: "category",
      });

      Media.belongsTo(models.SubCategory, {
        foreignKey: "subcategoryId",
        as: "subcategory",
      });

      Media.hasMany(models.Like, {
        foreignKey: "mediaId",
        as: "like",
      });

      Media.hasMany(models.Comments, {
        foreignKey: "mediaId",
        as: "comments",
      });

      Media.hasMany(models.Views, {
        foreignKey: "mediaId",
        as: "views",
      });
    }
  }

  Media.init(
    {
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      tags: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      duration: {
        type: DataTypes.INTEGER,
        defaultValue: 50,
      },
      teacherId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      categoryId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      subcategoryId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      courseId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      type: {
        type: DataTypes.ENUM("short", "video"),
        allowNull: false,
        defaultValue: "video",
      },
    },
    {
      sequelize,
      modelName: "Media",
      tableName: "tbl_media",
      paranoid: true, // Enables soft deletes (deletedAt column)
    }
  );

  return Media;
};
