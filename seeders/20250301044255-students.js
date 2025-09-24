"use strict";
const { transliterate } = require("transliteration");

const { toHash } = require("../utils/passwords");
const { phone_number } = require("faker/lib/locales/az");
const { faker } = require("@faker-js/faker");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const maleNames = [
      "Myrat",
      "Begenç",
      "Dovran",
      "Hoja",
      "Ata",
      "Merdan",
      "Nurýagdy",
      "Jumaguly",
      "Amangeldi",
      "Aýdogdy",
      "Baýram",
      "Rejep",
      "Süleýman",
      "Allaguly",
      "Serdar",
      "Batyr",
      "Türkmen",
      "Toýly",
      "Mämmet",
      "Ýusup",
      "Agamyrat",
      "Hojamuhammet",
      "Gurbangeldi",
      "Berdimyrat",
      "Maksat",
      "Şöhrat",
      "Hally",
      "Gurbanmyrat",
      "Muhammet",
      "Saparmyrat",
      "Azat",
      "Oraz",
      "Ýagşymyrat",
      "Baýrambeg",
      "Bekmyrat",
      "Guwanç",
      "Şatlyk",
      "Jumamyrat",
      "Han",
      "Dädebaý",
      "Dowlet",
      "Jumadurdy",
      "Ýakup",
      "Sapa",
      "Şükür",
      "Ilgizar",
      "Annaguly",
      "Rahman",
      "Bekdurdy",
      "Nury",
    ];

    const maleSurnames = [
      "Geldimyradow",
      "Baýramow",
      "Rejepow",
      "Saparow",
      "Hojamuhammedow",
      "Amanow",
      "Gurbanow",
      "Nurmyradow",
      "Süleýmanow",
      "Batyrmyradow",
      "Ataýew",
      "Toýlyýew",
      "Guwançow",
      "Mämmedow",
      "Myradow",
      "Hojagulyýew",
      "Berdimyradow",
      "Dovranow",
      "Allagulyýew",
      "Gurbanmyradow",
      "Şöhradow",
      "Hallyýew",
      "Muhammedow",
      "Saparmyradow",
      "Orazow",
      "Ýagşymyradow",
      "Baýrambegow",
      "Bekmyradow",
      "Jumamyradow",
      "Ilgizarow",
      "Hanow",
      "Jumadurdyýew",
      "Sapaýew",
      "Rahmanow",
      "Bekdurdyýew",
      "Nuryýew",
      "Türkmenow",
      "Şükürow",
      "Serdarow",
      "Annagulyýew",
      "Azadow",
      "Ýusupow",
      "Agamyradow",
      "Dowletow",
      "Geldimyradow",
      "Begençow",
      "Batyrmyradow",
      "Türkmenbaşyýew",
      "Jumagulyýew",
      "Nurýagdyýew",
    ];

    const femaleNames = [
      "Aýgözel",
      "Gulnara",
      "Maýsa",
      "Gülşat",
      "Aýsoltan",
      "Näzik",
      "Aýperi",
      "Oguljeren",
      "Aýjemal",
      "Aýnur",
      "Saýara",
      "Jahan",
      "Gülruh",
      "Gülälek",
      "Gülzar",
      "Mähriban",
      "Ogulgerek",
      "Şirin",
      "Aýgül",
      "Merdanä",
      "Näzli",
      "Sülgün",
      "Aýjan",
      "Bibigül",
      "Altyn",
      "Ogulsuraý",
      "Aýkerem",
      "Aýnaz",
      "Ogulşeker",
      "Täzegül",
      "Sona",
      "Gülbahar",
      "Gülçemen",
      "Jemile",
      "Gülendam",
      "Orazgül",
      "Gülhajat",
      "Aýjahan",
      "Aýnabat",
      "Öwezgül",
      "Gözel",
      "Şamyrat",
      "Şeker",
      "Merjen",
      "Meýlis",
      "Dilber",
      "Nurana",
      "Jumaý",
      "Pähim",
      "Aýlaw",
    ];

    const femaleSurnames = [
      "Geldimyradowa",
      "Baýramowa",
      "Rejepowa",
      "Saparowa",
      "Hojamuhammedowa",
      "Amanowa",
      "Gurbanowa",
      "Nurmyradowa",
      "Süleýmanowa",
      "Batyrmyradowa",
      "Ataýewa",
      "Toýlyýewa",
      "Guwançowa",
      "Mämmedowa",
      "Myradowa",
      "Hojagulyýewa",
      "Berdimyradowa",
      "Dovranowa",
      "Allagulyýewa",
      "Gurbanmyradowa",
      "Şöhradowa",
      "Hallyýewa",
      "Muhammedowa",
      "Saparmyradowa",
      "Orazowa",
      "Ýagşymyradowa",
      "Baýrambegowa",
      "Bekmyradowa",
      "Jumamyradowa",
      "Ilgizarowa",
      "Hanowa",
      "Jumadurdyýewa",
      "Sapaýewa",
      "Rahmanowa",
      "Bekdurdyýewa",
      "Nuryýewa",
      "Türkmenowa",
      "Şükürowa",
      "Serdarowa",
      "Annagulyýewa",
      "Azadowa",
      "Ýusupowa",
      "Agamyradowa",
      "Dowletowa",
      "Geldimyradowa",
      "Begençowa",
      "Batyrmyradowa",
      "Türkmenbaşyýewa",
      "Jumagulyýewa",
      "Nurýagdyýewa",
    ];
    const jobs = await queryInterface.sequelize.query(
      `SELECT id , name FROM tbl_jobs`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    const hashedPassword = await toHash("test12345");

    const students = [];
    const usernames = [];

    for (const job of jobs) {
      for (let year = 2019; year <= 2024; year++) {
        for (let group = 1; group <= 3; group++) {
          let count = 25;
          while (count--) {
            let isMale = Math.random() < 0.6;
            let fullName = isMale
              ? `${
                  maleSurnames[Math.floor(Math.random() * maleSurnames.length)]
                } ${maleNames[Math.floor(Math.random() * maleNames.length)]}`
              : `${
                  femaleSurnames[
                    Math.floor(Math.random() * femaleSurnames.length)
                  ]
                } ${
                  femaleNames[Math.floor(Math.random() * femaleNames.length)]
                }`;

            let username = `${transliterate(job.name).toUpperCase()}_${year}_${
              25 - count
            }_${group}`;
            students.push({
              fullName,
              year,
              jobId: job.id,
              username,
            });
            usernames.push(username);
          }
        }
      }
    }

    // Step 1: insert students
    await queryInterface.bulkInsert(
      "tbl_students",
      students.map((s) => ({
        fullName: s.fullName,
        year: s.year,
        jobId: s.jobId,
        createdAt: new Date(),
        updatedAt: new Date(),
      })),
      {}
    );

    // Step 2: fetch inserted students by username order
    const insertedStudents = await queryInterface.sequelize.query(
      `SELECT id FROM tbl_students ORDER BY id ASC LIMIT ${students.length}`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    // Step 3: insert users linked to studentId

    const users = students.map((student, i) => ({
      username: student.username.split(" ").join("_").toLocaleLowerCase(),
      phoneNumber: faker.phone.number("+9936# ######"),
      password: hashedPassword,
      studentId: insertedStudents[i].id,
      role: "user",
      active: true,
      registerMethod: "Seeder file arkaly goşyldy",
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    await queryInterface.bulkInsert("tbl_users", users, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("tbl_users", null, {});
    await queryInterface.bulkDelete("tbl_students", null, {});
  },
};
