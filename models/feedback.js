"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Feedback extends Model {
    static associate(models) {
      // No associations for now
    }
  }

  Feedback.init(
    {
      fullName: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: { msg: "Doly ady boş bolmaly däl" },
          len: {
            args: [3, 100],
            msg: "Doly ady iň az 3 harp bolmaly",
          },
        },
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: { msg: "Telefon belgisi boş bolmaly däl" },
          is: {
            args: /^[+0-9\s\-()]+$/i,
            msg: "Telefon belgisi dogry formatda däl",
          },
        },
      },
      text: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: { msg: "Hat mazmuny boş bolmaly däl" },
          len: {
            args: [5, 500],
            msg: "Hat mazmuny iň az 5 harp bolmaly",
          },
        },
      },
    },
    {
      sequelize,
      tableName: "tbl_feedback",
      modelName: "Feedback",
    }
  );

  return Feedback;
};
