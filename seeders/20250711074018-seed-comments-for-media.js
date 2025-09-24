"use strict";

const { faker } = require("@faker-js/faker");

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Get all media entries
    const mediaItems = await queryInterface.sequelize.query(
      `SELECT id FROM tbl_media WHERE deletedAt IS NULL`,
      {
        type: Sequelize.QueryTypes.SELECT,
      }
    );

    // 2. Get all user IDs (assuming users already exist)
    const users = await queryInterface.sequelize.query(
      `SELECT id FROM tbl_users WHERE deletedAt IS NULL`,
      {
        type: Sequelize.QueryTypes.SELECT,
      }
    );

    if (users.length === 0 || mediaItems.length === 0) return;

    const comments = [];

    for (const media of mediaItems) {
      const numberOfComments = faker.number.int({ min: 20, max: 30 });

      for (let i = 0; i < numberOfComments; i++) {
        const randomUser = faker.helpers.arrayElement(users);
        comments.push({
          text: faker.lorem.sentences({ min: 1, max: 2 }),
          mediaId: media.id,
          userId: randomUser.id,
          parentId: null, // top-level comment
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }

    await queryInterface.bulkInsert("tbl_comments", comments);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("tbl_comments", null, {});
  },
};
