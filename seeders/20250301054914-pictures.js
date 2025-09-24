"use strict";

const { generateSmallImage } = require("../utils/generate-small-image");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const maleImages = [
      "uploads/pictures/male_1.jpg",
      "uploads/pictures/male_2.jpg",
      "uploads/pictures/male_3.jpg",
      "uploads/pictures/male_4.jpg",
      "uploads/pictures/male_5.jpg",
      "uploads/pictures/male_6.jpeg",
      "uploads/pictures/male_7.jpeg",
    ];
    const femaleImages = [
      "uploads/pictures/female_1.jpg",
      "uploads/pictures/female_2.jpg",
      "uploads/pictures/female_3.jpeg",
    ];
    const images = [
      "uploads/pictures/nat_1.jpg",
      "uploads/pictures/nat_2.jpg",
      "uploads/pictures/nat_3.jpg",
      "uploads/pictures/nat_4.jpg",
      "uploads/pictures/nat_5.jpg",
      "uploads/pictures/nat_6.jpg",
      "uploads/pictures/nat_7.jpg",
      "uploads/pictures/nat_8.jpg",
    ];

    // Fetch users + fullName from student or teacher
    const users = await queryInterface.sequelize.query(
      `
      SELECT 
        u.id as id,
        u.studentId,
        u.teacherId,
        COALESCE(s.fullName, t.fullName) as fullName
      FROM tbl_users u
      LEFT JOIN tbl_students s ON u.studentId = s.id
      LEFT JOIN tbl_teachers t ON u.teacherId = t.id
      WHERE u.studentId IS NOT NULL OR u.teacherId IS NOT NULL
      `,
      {
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    const courses = await queryInterface.sequelize.query(
      `SELECT id FROM tbl_courses`,
      {
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    let result = [];

    for (const user of users) {
      const surname = user.fullName?.trim()?.split(" ")[0] || "";
      const isMale = surname.endsWith("w"); // basic guess
      const picture = isMale
        ? maleImages[Math.floor(Math.random() * maleImages.length)]
        : femaleImages[Math.floor(Math.random() * femaleImages.length)];

      const originalName = picture.split("/").pop().split(".")[0];

      result.push({
        path: picture,
        originalName,
        userId: user.id,
        studentId: user.studentId || null,
        teacherId: user.teacherId || null,
      });
    }

    for (const course of courses) {
      const picture = images[Math.floor(Math.random() * images.length)];
      const originalName = picture.split("/").pop().split(".")[0];

      result.push({
        path: picture,
        originalName,
        courseId: course.id,
      });
    }

    // Generate small_path + timestamps
    for (const file of result) {
      file.small_path = await generateSmallImage(file.path);
      file.createdAt = new Date();
      file.updatedAt = new Date();
    }

    await queryInterface.bulkInsert("tbl_files", result, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("tbl_files", null, {});
  },
};
