"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Category extends Model {
    static associate(models) {
      Category.hasMany(models.SubCategory, {
        foreignKey: "categoryId",
        as: "subcategories",
        onDelete: "CASCADE",
      });
    }
  }

  Category.init(
    {
      title: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: { msg: "Category title is required" },
          len: {
            args: [2, 100],
            msg: "Category title must be between 2 and 100 characters",
          },
        },
      },
    },
    {
      sequelize,
      modelName: "Category",
      tableName: "tbl_category",
      paranoid: true,
    }
  );

  return Category;
};
