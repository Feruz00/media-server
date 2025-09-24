"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class SubCategory extends Model {
    static associate(models) {
      SubCategory.belongsTo(models.Category, {
        foreignKey: "categoryId",
        as: "category",
        onDelete: "CASCADE",
      });
    }
  }

  SubCategory.init(
    {
      title: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: { msg: "Subcategory title is required" },
          len: {
            args: [2, 100],
            msg: "Subcategory title must be between 2 and 100 characters",
          },
        },
      },
      categoryId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          isInt: { msg: "categoryId must be an integer" },
          min: {
            args: [1],
            msg: "categoryId must be greater than zero",
          },
        },
      },
    },
    {
      sequelize,
      modelName: "SubCategory",
      tableName: "tbl_sub_category",
      paranoid: true,
    }
  );

  return SubCategory;
};
