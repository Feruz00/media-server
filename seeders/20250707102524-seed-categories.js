"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert("tbl_category", [
      {
        title: "Technology",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        title: "Lifestyle",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        title: "Education",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("tbl_category", null, {});
  },
};
