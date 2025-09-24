"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("tbl_users", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      username: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      phoneNumber: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      password: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },

      teacherId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "tbl_teachers",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },

      studentId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "tbl_students",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },

      workerId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "tbl_workers",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },

      role: {
        type: Sequelize.ENUM("superadmin", "admin", "user"),
        allowNull: false,
      },

      last_login: {
        allowNull: true,
        type: Sequelize.DATE,
      },
      resetToken: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      resetExpires: {
        allowNull: true,
        type: Sequelize.DATE,
      },
      registerMethod: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: "",
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      deletedAt: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });
  },
  async down(queryInterface, Sequelize) {
    // Remove the table and the enums
    await queryInterface.dropTable("tbl_users");
  },
};
