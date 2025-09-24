"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const jobs = [
      {
        name: "Matematika",
        description:
          "Sanlar we algebra, geometriýa we statistika bilen işleşmek, dürli derejeli matematik bilimleri öwretmek.",
        facultyId: 1,
      },
      {
        name: "Fizika",
        description:
          "Tejribeler we teoriýalar arkaly fiziki hadysalary düşündirmek, energiýa we hereket kanunlaryny öwretmek.",
        facultyId: 1,
      },
      {
        name: "Himiýa",
        facultyId: 2,
        description:
          "Molekulýar we atom gurluşlary, himiki reaksiýalar we laboratoriýa tejribeleri bilen meşgullanmak.",
      },
      {
        name: "Biologiýa",
        facultyId: 2,
        description:
          "Diri organizmleriň gurluşy, ösmegi, genetika we ekologiýa boýunça okuw bermegi maksat edinýär.",
      },
      {
        name: "Geografiýa",
        facultyId: 2,
        description:
          "Fiziki we ykdysady geografiýa, kartografiýa we tebigy hadysalar boýunça bilim bermek.",
      },
      {
        name: "Inžener",
        facultyId: 1,
        description:
          "Tehniki çözgütler we taslamalar bilen işlemek, gurluşyk, mehanika we elektronika bilen baglanyşykly bilimleri öwretmek.",
      },
      {
        name: "Rus dili",
        facultyId: 4,
        description:
          "Rus diliniň grammatiki we fonetik aýratynlyklaryny öwretmek, edebiýatyň klassik we döwrebap eserlerini seljermek.",
      },
      {
        name: "Iňlis dili",
        facultyId: 4,
        description:
          "Iňlis diliniň fonetik, leksik we grammatiki gurluşlaryny öwretmek, gepleşik başarnyklaryny ösdürmek.",
      },
      {
        name: "Taryh",
        facultyId: 3,
        description:
          "Taryhy wakalary we şahsyýetleri öwrenmek, milli we dünýä taryhynyň ösüş tapgyrlary boýunça bilim bermek.",
      },
      {
        name: "Türkmen dili",
        facultyId: 5,
        description:
          "Türkmen diliniň ýazuw we gepleşik aýratynlyklaryny öwretmek, edebiýat we poeziýa boýunça bilim bermek.",
      },
      {
        name: "Mekdebe çenli bilim we terbiýe",
        facultyId: 6,
        description:
          "Çagalaryň irki ösüşine goldaw bermek, terbiýeçilik metodlaryny we amaly usullary ulanmak.",
      },
      {
        name: "Başlangyç synp bilimleri",
        facultyId: 6,
        description:
          "Başlangyç synp okuwçylary üçin esaslaýyn bilimleri öwretmek, çagalarda pikirleniş we öwreniş endiklerini ösdürmek.",
      },
    ];
    await queryInterface.bulkInsert(
      "tbl_jobs",
      jobs.map((row) => ({
        ...row,

        createdAt: new Date(),
        updatedAt: new Date(),
      })),
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("tbl_jobs", null, {});
  },
};
