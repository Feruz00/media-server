"use strict";

const { phone_number } = require("faker/lib/locales/cz");
const { toHash } = require("../utils/passwords");
const { faker } = require("@faker-js/faker");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const hashedPassword = await toHash("test12345");

    // Step 1: Insert workers
    await queryInterface.bulkInsert("tbl_workers", [
      {
        fullName: "Super Admin",
        jobName: "IT Director",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        fullName: "Admin User",
        jobName: "System Administrator",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        fullName: "Regular User",
        jobName: "Support Technician",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    // Step 2: Get worker IDs manually
    const [results] = await queryInterface.sequelize.query(
      `SELECT id, fullName FROM tbl_workers WHERE fullName IN ('Super Admin', 'Admin User', 'Regular User')`
    );

    const getWorkerId = (name) =>
      results.find((w) => w.fullName === name)?.id || null;

    // Step 3: Insert users with correct workerId
    await queryInterface.bulkInsert("tbl_users", [
      {
        username: "superadmin",
        password: hashedPassword,
        role: "superadmin",
        active: true,
        workerId: getWorkerId("Super Admin"),
        studentId: null,
        teacherId: null,
        phoneNumber: faker.phone.number("+9936# ######"),
        registerMethod: "Seeder file arkaly goşyldy",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        username: "admin",
        password: hashedPassword,
        role: "admin",
        active: true,
        workerId: getWorkerId("Admin User"),
        phoneNumber: faker.phone.number("+9936# ######"),
        registerMethod: "Seeder file arkaly goşyldy",
        studentId: null,
        teacherId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        username: "user",
        password: hashedPassword,
        role: "user",
        phoneNumber: faker.phone.number("+9936# ######"),
        registerMethod: "Seeder file arkaly goşyldy",
        active: true,
        workerId: getWorkerId("Regular User"),
        studentId: null,
        teacherId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("tbl_users", {
      username: ["superadmin", "admin", "user"],
    });

    await queryInterface.bulkDelete("tbl_workers", {
      fullName: ["Super Admin", "Admin User", "Regular User"],
    });
  },
};
