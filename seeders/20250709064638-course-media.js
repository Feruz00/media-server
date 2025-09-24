"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { Teachers, Courses, Media, Files } = require("../models");
    const path = require("path");
    const teachers = await Teachers.findAll({ include: ["courses"] });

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

    let allMedia = [];

    for (const teacher of teachers) {
      const teacherCourses = teacher.courses || [];
      for (const course of teacherCourses) {
        const mediaCount = Math.floor(Math.random() * 11) + 20; // 20-30
        for (let i = 0; i < mediaCount; i++) {
          const fileIdx = i % 2;
          const fileData = mediaFiles[fileIdx];

          const titleType = i % 3 === 0 ? "Leksiya" : "Amaly";
          const title = `${titleType} ${i + 1}`;

          const media = await Media.create({
            title,
            description:
              "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque et euismod ligula.",
            tags: ["example", "tag", "media"],
            duration: fileData.duration,
            teacherId: teacher.id,
            courseId: course.id,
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
    }

    console.log(`Seeded ${allMedia.length} media entries.`);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("tbl_media", null, {});
    await queryInterface.bulkDelete("tbl_files", null, {});
  },
};
