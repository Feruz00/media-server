"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Comments extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Comments.belongsTo(models.Media, {
        foreignKey: "mediaId",
        as: "media",
      });

      Comments.belongsTo(models.Users, {
        foreignKey: "userId",
        as: "user",
      });

      Comments.hasMany(models.Comments, {
        foreignKey: "parentId",
        as: "children",
      });

      Comments.belongsTo(models.Comments, {
        foreignKey: "parentId",
        as: "parent",
      });
    }
  }
  Comments.init(
    {
      text: DataTypes.STRING,
      mediaId: DataTypes.INTEGER,
      userId: DataTypes.INTEGER,
      parentId: DataTypes.INTEGER,
    },
    {
      sequelize,
      tableName: "tbl_comments",
      paranoid: true,
      modelName: "Comments",
    }
  );
  return Comments;
};
