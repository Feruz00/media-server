"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("tbl_files", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      path: {
        type: Sequelize.STRING,
      },
      small_path: {
        type: Sequelize.STRING,
      },
      screen: {
        type: Sequelize.STRING,
      },
      screen_small: {
        type: Sequelize.STRING,
      },
      originalName: {
        type: Sequelize.STRING,
      },
      mimetype: {
        type: Sequelize.STRING,
      },
      size: {
        type: Sequelize.INTEGER,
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
      mediaId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "tbl_media",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },

      categoryId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "tbl_category",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      subcategoryId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "tbl_sub_category",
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

      userId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "tbl_users",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },

      courseId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "tbl_courses",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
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
    await queryInterface.dropTable("tbl_files");
  },
};
