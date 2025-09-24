"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { Category, SubCategory, Media, Files } = require("../models");
    const path = require("path");

    const mediaFiles = [
      {
        path: "uploads/test/media_1.mp4",
        screen: "uploads/test/gal-1.jpeg",
        screen_small: "uploads/test/gal-1-small.jpeg",
        duration: 272,
      },
      {
        path: "uploads/test/media_2.mp4",
        screen: "uploads/test/gal-2.jpeg",
        screen_small: "uploads/test/gal-2-small.jpeg",
        duration: 272,
      },
    ];

    const subcategories = await SubCategory.findAll({
      include: [{ model: Category, as: "category" }],
    });

    let allMedia = [];

    for (const subcategory of subcategories) {
      const mediaCount = Math.floor(Math.random() * 6) + 15; // 15–20
      for (let i = 0; i < mediaCount; i++) {
        const fileIdx = i % 2;
        const fileData = mediaFiles[fileIdx];
        const title = `Wideo-${subcategory.title.replace(/\s+/g, "-")}-${
          i + 1
        }`;

        const media = await Media.create({
          title,
          description:
            "Bu wideoda degişli mowzuk boýunça maglumatlar beýan edilýär.",
          tags: ["subcategory", "video", subcategory.title.toLowerCase()],
          duration: fileData.duration,
          categoryId: subcategory.category.id,
          subcategoryId: subcategory.id,
          type: "video",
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
    }

    console.log(`Seeded ${allMedia.length} media entries for subcategories.`);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("tbl_media", null, {});
    await queryInterface.bulkDelete("tbl_files", null, {});
  },
};
