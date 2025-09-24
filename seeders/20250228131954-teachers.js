"use strict";

const { phone_number } = require("faker/lib/locales/de");
const { toHash } = require("../utils/passwords");
const { faker } = require("@faker-js/faker");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { Teachers, Users } = require("../models");
    const hashedPassword = await toHash("test12345");

    const teacherInfo = [
      {
        name: "Matematika we ony okatmagyň usulýeti",
        departmentId: 1,
        leadTeacher: {
          fullName: "Amanmyrat Durdyýew",
          jobName: "Kafedra müdiri",
          username: "adurdyyev_lead",
        },
        teachers: [
          {
            fullName: "Gülşat Rejepowa",
            jobName: "Professor",
            username: "grejepowa01",
          },
          {
            fullName: "Myrat Annaberdiýew",
            jobName: "Baş mugallym",
            username: "mannaberdiyev02",
          },
          {
            fullName: "Maýsa Orazowa",
            jobName: "Ýaş mugallym",
            username: "morazowa03",
          },
          {
            fullName: "Jumageldi Atayew",
            jobName: "Senior mugallym",
            username: "jatayew04",
          },
        ],
      },
      {
        name: "Informatika we ony okatmagyň usulýeti",
        departmentId: 2,
        leadTeacher: {
          fullName: "Batyr Geldiýew",
          jobName: "Kafedra müdiri",
          username: "bgeldiyev_lead",
        },
        teachers: [
          {
            fullName: "Jahan Nepesowa",
            jobName: "Professor",
            username: "jnepesowa05",
          },
          {
            fullName: "Döwran Gurbanmyradow",
            jobName: "Baş mugallym",
            username: "dgurbanmyradow06",
          },
          {
            fullName: "Şasenem Ýagşymyradowa",
            jobName: "Ýaş mugallym",
            username: "syagshymyradowa07",
          },
          {
            fullName: "Allanur Meredow",
            jobName: "Senior mugallym",
            username: "ameredow08",
          },
        ],
      },
      {
        name: "Himiýa we ony okatmagyň usulýeti",
        departmentId: 3,
        leadTeacher: {
          fullName: "Rahman Saparow",
          jobName: "Kafedra müdiri",
          username: "rsaparow_lead",
        },
        teachers: [
          {
            fullName: "Aýgül Mämmedowa",
            jobName: "Professor",
            username: "amammedowa09",
          },
          {
            fullName: "Öwez Annaýew",
            jobName: "Baş mugallym",
            username: "oannayew10",
          },
          {
            fullName: "Perhat Baýramow",
            jobName: "Ýaş mugallym",
            username: "pbayramow11",
          },
          {
            fullName: "Selbi Nurmuhammedowa",
            jobName: "Senior mugallym",
            username: "snurmuhammedowa12",
          },
        ],
      },
      {
        departmentId: 4,
        name: "Fizika we ony okatmagyň usulýeti",
        leadTeacher: {
          fullName: "Şatlyk Hojaýew",
          jobName: "Kafedra müdiri",
          username: "shojayew_lead",
        },
        teachers: [
          {
            fullName: "Jemal Mämmedowa",
            jobName: "Professor",
            username: "jmammedowa13",
          },
          {
            fullName: "Bekdurdy Baýramow",
            jobName: "Baş mugallym",
            username: "bbayramow14",
          },
          {
            fullName: "Ogulsenem Ataýewa",
            jobName: "Ýaş mugallym",
            username: "oatayewa15",
          },
          {
            fullName: "Gurbangeldi Rejepow",
            jobName: "Senior mugallym",
            username: "grejepow16",
          },
        ],
      },
      {
        name: "Geografiýa we ony okatmagyň usulýeti",
        departmentId: 5,
        leadTeacher: {
          fullName: "Ýazmuhammet Orazow",
          jobName: "Kafedra müdiri",
          username: "yorazow_lead",
        },
        teachers: [
          {
            fullName: "Ogulnar Annaýewa",
            jobName: "Professor",
            username: "oannayewa17",
          },
          {
            fullName: "Begenç Hojaýew",
            jobName: "Baş mugallym",
            username: "bhojayew18",
          },
          {
            fullName: "Aýjemal Rejepowa",
            jobName: "Ýaş mugallym",
            username: "arejepowa19",
          },
          {
            fullName: "Serdar Saryýew",
            jobName: "Senior mugallym",
            username: "ssaryyew20",
          },
        ],
      },
      {
        name: "Türkmen dili we ony okatmagyň usulýeti",
        departmentId: 14,
        leadTeacher: {
          fullName: "Sona Geldiýewa",
          jobName: "Kafedra müdiri",
          username: "sgeldiyeva_lead",
        },
        teachers: [
          {
            fullName: "Batyr Jumamyradow",
            jobName: "Dosent",
            username: "bjumamyradow21",
          },
          {
            fullName: "Ogulgerek Myradowa",
            jobName: "Baş mugallym",
            username: "omyradowa22",
          },
          {
            fullName: "Maksat Hydyrow",
            jobName: "Ýaş mugallym",
            username: "mhydyrow23",
          },
          {
            fullName: "Maýagözel Saparowa",
            jobName: "Senior mugallym",
            username: "msaparowa24",
          },
        ],
      },
      {
        name: "Rus dili we ony okatmagyň usulýeti",
        departmentId: 11,
        leadTeacher: {
          fullName: "Olga Ivanowa",
          jobName: "Kafedra müdiri",
          username: "oivanowa_lead",
        },
        teachers: [
          {
            fullName: "Sergeý Petroýew",
            jobName: "Dosent",
            username: "spetroyev25",
          },
          {
            fullName: "Anastasiýa Romanowa",
            jobName: "Baş mugallym",
            username: "aromanowa26",
          },
          {
            fullName: "Dmitriý Fedorow",
            jobName: "Ýaş mugallym",
            username: "dfedorow27",
          },
          {
            fullName: "Natalýa Smirnowa",
            jobName: "Senior mugallym",
            username: "nsmirnowa28",
          },
        ],
      },
      {
        name: "Pedagogika we ony okatmagyň usulýeti",
        departmentId: 13,
        leadTeacher: {
          fullName: "Rahman Orazow",
          jobName: "Kafedra müdiri",
          username: "rorazow_lead",
        },
        teachers: [
          {
            fullName: "Aýgözel Jumamyradowa",
            jobName: "Professor",
            username: "ajumamyradowa29",
          },
          {
            fullName: "Jahan Baýramowa",
            jobName: "Baş mugallym",
            username: "jbayramowa30",
          },
          {
            fullName: "Döwran Ataýew",
            jobName: "Ýaş mugallym",
            username: "datayew31",
          },
          {
            fullName: "Maýa Saryýewa",
            jobName: "Senior mugallym",
            username: "msaryyewa32",
          },
        ],
      },
    ];

    const allTeachers = teacherInfo.flatMap(
      ({ leadTeacher, teachers, departmentId }) => [
        { ...leadTeacher, departmentId },
        ...teachers.map((t) => ({ ...t, departmentId })),
      ]
    );

    await queryInterface.bulkInsert(
      "tbl_teachers",
      allTeachers.map((t) => ({
        fullName: t.fullName,
        jobName: t.jobName,
        departmentId: t.departmentId,
        createdAt: new Date(),
        updatedAt: new Date(),
      }))
    );

    // Insert into tbl_teachers
    const insertedTeachers = await queryInterface.sequelize.query(
      `SELECT id, fullName FROM tbl_teachers WHERE fullName IN (:names)`,
      {
        replacements: { names: allTeachers.map((t) => t.fullName) },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    const usernameToTeacher = {};
    for (const teacher of insertedTeachers) {
      const match = allTeachers.find((t) => t.fullName === teacher.fullName);
      if (match) {
        usernameToTeacher[match.username] = teacher.id;
      }
    }

    // Insert users
    const users = allTeachers.map((t) => ({
      username: t.username,
      password: hashedPassword,
      role: "admin",
      phoneNumber: faker.phone.number("+9936# ######"),
      registerMethod: "Seeder file arkaly goşyldy",
      teacherId: usernameToTeacher[t.username],
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    await queryInterface.bulkInsert("tbl_users", users, {});

    // Fetch user IDs for lead/dean mapping
    const userRecords = await queryInterface.sequelize.query(
      `SELECT id, username, teacherId FROM tbl_users WHERE username IN (:usernames)`,
      {
        replacements: {
          usernames: allTeachers.map((t) => t.username),
        },
        type: queryInterface.sequelize.QueryTypes.SELECT,
      }
    );

    // Create department lead entries
    const departmentLeads = teacherInfo.map((t) => {
      const user = userRecords.find(
        (u) => u.username === t.leadTeacher.username
      );
      return {
        departmentId: t.departmentId,
        teacherId: user.teacherId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    });

    await queryInterface.bulkInsert(
      "tbl_department_to_leads",
      departmentLeads,
      {}
    );

    // Create faculty lead (dean) entries
    const departments = await queryInterface.sequelize.query(
      `SELECT id, facultyId FROM tbl_departments`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    const usedFaculties = new Set();
    const facultyLeads = [];

    for (const t of teacherInfo) {
      const randomTeacher =
        t.teachers[Math.floor(Math.random() * t.teachers.length)];
      const user = userRecords.find(
        (u) => u.username === randomTeacher.username
      );
      const department = departments.find((d) => d.id === t.departmentId);

      if (user && department && !usedFaculties.has(department.facultyId)) {
        usedFaculties.add(department.facultyId);
        facultyLeads.push({
          facultyId: department.facultyId,
          teacherId: user.teacherId,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }

    await queryInterface.bulkInsert("tbl_faculty_to_leads", facultyLeads, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("tbl_faculty_to_leads", null, {});
    await queryInterface.bulkDelete("tbl_department_to_leads", null, {});
    await queryInterface.bulkDelete("tbl_users", null, {});
    await queryInterface.bulkDelete("tbl_teachers", null, {});
  },
};
