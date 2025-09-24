"use strict";

const { faker } = require("@faker-js/faker");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { Media, Files } = require("../models");
    const path = require("path");

    const mediaFiles = [
      {
        path: "uploads/test/short_1.mp4",
        screen: "uploads/test/gal-1.jpeg",
        screen_small: "uploads/test/gal-1-small.jpeg",
        duration: 11,
      },
      {
        path: "uploads/test/short_2.mp4",
        screen: "uploads/test/gal-1.jpeg",
        screen_small: "uploads/test/gal-1-small.jpeg",
        duration: 14,
      },
      {
        path: "uploads/test/short_3.mp4",
        screen: "uploads/test/gal-1.jpeg",
        screen_small: "uploads/test/gal-1-small.jpeg",
        duration: 24,
      },
      {
        path: "uploads/test/short_4.mp4",
        screen: "uploads/test/gal-1.jpeg",
        screen_small: "uploads/test/gal-1-small.jpeg",
        duration: 11,
      },
      {
        path: "uploads/test/short_5.mp4",
        screen: "uploads/test/gal-1.jpeg",
        screen_small: "uploads/test/gal-1-small.jpeg",
        duration: 11,
      },
    ];

    const generateShortTitle = () => {
      return faker.lorem.words(14); // Generates 5 random words as the title
    };
    let allMedia = [],
      i = 100;

    while (i--) {
      const title = generateShortTitle();

      const fileIdx = Math.floor(Math.random(5));
      const fileData = mediaFiles[fileIdx];
      const media = await Media.create({
        title,
        description: faker.lorem.text(),
        tags: [
          faker.word.noun(),
          faker.word.noun(),
          faker.word.noun(),
          faker.word.noun(),
        ],
        duration: fileData.duration,
        type: "short",
      });

      await Files.create({
        path: fileData.path,
        screen: fileData.screen,
        screen_small: fileData.screen_small,
        originalName: path.basename(fileData.path),
        mimetype: "video/mp4",
        size: 123456,
        mediaId: media.id,
      });

      allMedia.push(media);
    }

    console.log(`Seeded ${allMedia.length} media entries for subcategories.`);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("tbl_media", null, {});
    await queryInterface.bulkDelete("tbl_files", null, {});
  },
};
