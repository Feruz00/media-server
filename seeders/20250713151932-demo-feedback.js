"use strict";

const { faker } = require("@faker-js/faker");

module.exports = {
  async up(queryInterface, Sequelize) {
    const turkmenPhones = () => {
      const prefix = ["+99361", "+99362", "+99363", "+99364", "+99365"];
      const suffix = faker.string.numeric(5);
      return faker.helpers.arrayElement(prefix) + suffix;
    };

    const turkmenNames = [
      "Aman Amanow",
      "Merjen Geldiýewa",
      "Ýusup Rejepow",
      "Bibigül Hemraýewa",
      "Myrat Saparow",
      "Aýlar Öwezowa",
      "Araz Durdymyradow",
      "Gülzade Aşyrowa",
      "Hoja Geldimyradow",
      "Altyn Gurbanowa",
      "Annageldi Atamyradow",
      "Şatlyk Hojamyradow",
      "Rahym Amanow",
      "Gülälek Garajaýewa",
      "Rejep Allanazarow",
      "Ýazgül Myradowa",
      "Batyr Bayramow",
      "Gülşat Berdimyradowa",
      "Sona Agamyradowa",
      "Oraz Muhammetmyradow",
    ];

    const feedbacks = Array.from({ length: 50 }).map(() => ({
      fullName: faker.helpers.arrayElement(turkmenNames),
      phone: turkmenPhones(),
      text: faker.lorem.sentences(3),
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    await queryInterface.bulkInsert("tbl_feedback", feedbacks, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("tbl_feedback", null, {});
  },
};
