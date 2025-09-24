"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Views extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Views.belongsTo(models.Users, {
        foreignKey: "userId",
        as: "user",
      });
      Views.belongsTo(models.Media, {
        foreignKey: "mediaId",
        as: "media",
      });
    }
  }
  Views.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      mediaId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      watchedDuration: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
      },
      totalDuration: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "Views",
      tableName: "tbl_views",
    }
  );
  return Views;
};
