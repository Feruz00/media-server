"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Like extends Model {
    static associate(models) {
      Like.belongsTo(models.Users, { foreignKey: "userId" });
      Like.belongsTo(models.Media, { foreignKey: "mediaId" });
    }
  }

  Like.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      mediaId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      type: {
        type: DataTypes.ENUM("like", "dislike"),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "Like",
      tableName: "tbl_likes",
    }
  );

  return Like;
};
