"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const departments = [
      {
        name: "Matematika we ony okatmagyň usulýeti",
        description:
          "Bu bölüm matematiki düşünjeleri we olary okatmagyň usullaryny öwredýär. Talyplar algebra, geometriýa, statistika we sanly analiz ýaly ugurlary çuňňur öwrenýärler. Mugallymçylyk ukyplaryny ösdürmek we okuw prosesini kämilleşdirmek esasy maksatlaryň biridir.",
        facultyId: 1, //1
      },
      {
        name: "Informatika we ony okatmagyň usulýeti",
        description:
          "Informatika bölümi kompýuter ylymlarynyň nazary we amaly esaslaryny öwredýär. Programmirleme, maglumatlar binýady, algoritmler we web-tehnologiýalar boýunça bilim berilýär. Talyplar bilim ulgamynda sanly tehnologiýalary ulanmagy öwrenýärler.",
        facultyId: 1, //2
      },
      {
        name: "Himiýa we ony okatmagyň usulýeti",
        description:
          "Bu bölüm himiýanyň nazary we amaly esaslaryny, şeýle hem ony okatmagyň usullaryny öwredýär. Laboratoriýa tejribeleri, himiki reaksiýalar we ekologik howpsuzlyk meseleleri boýunça çuňňur bilim berilýär. Mugallymlar täze öwretme usullaryny özleşdirýärler.",
        facultyId: 2, //3
      },
      {
        name: "Fizika we ony okatmagyň usulýeti",
        description:
          "Fizika bölümi tebigy hadysalary öwrenmek we olary okatmagyň metodikasyny işläp düzmek bilen meşgullanýar. Talyplar mehanika, optika, elektromagnetizm we termodinamika ýaly ugurlary öwrenýärler. Fiziki tejribeler möhüm orny eýeleýär.",
        facultyId: 1, //4
      },
      {
        name: "Geografiýa we ony okatmagyň usulýeti",
        description:
          "Geografiýa bölümi ýer ýüzüniň gurluşy, tebigy serişdeler, klimat we kartografiýa boýunça bilim berýär. Talyplar geografiýany okatmagyň täze usullaryny özleşdirýärler. Ekologiýa we geografiki maglumatlary seljermek boýunça tejribeler geçirilýär.",
        facultyId: 2, //5
      },
      {
        name: "Inženeriýa we ony okatmagyň usulýeti",
        description:
          "Inženeriýa bölümi tehnologik bilimleri we olary okatmagyň usullaryny öwretmek bilen meşgullanýar. Talyplar mehanika, elektroinženeriýa, gurluşyk tehnologiýalary we önümçilik ulgamlary boýunça bilim alýarlar. Tejribehana işleri geçirilýär.",
        facultyId: 1, //6
      },
      {
        name: "Biologiýa we ony okatmagyň usulýeti",
        description:
          "Biologiýa bölümi ösümlikler, haýwanlar we adam organizminiň gurluşyny öwredýär. Talyplar genetika, mikrobiologiýa we ekologiýa boýunça bilim alýarlar. Biologiýany okatmagyň interaktiw usullary öwrenilýär we amaly barlaglar geçirilýär.",
        facultyId: 2, //7
      },
      {
        name: "Türkmenistanyň taryhy we ony okatmagyň usulýeti",
        description:
          "Bu bölüm Türkmenistanyň taryhyny öwrenmek we ony okatmagyň usullaryny ösdürmek bilen meşgullanýar. Talyplar taryhy çeşmeleri seljerýärler, medeniýet we miras boýunça çuňňur bilim alýarlar. Taryhy öwretmegiň täze metodikalary ulanylýar.",
        facultyId: 3, //8
      },
      {
        name: "Dünýä taryhy we ony okatmagyň usulýeti",
        description:
          "Dünýä taryhy bölümi dürli döwürlerdäki möhüm wakalary, syýasy we ykdysady ösüşleri öwrenýär. Talyplar taryhy derňemek usullaryny özleşdirýärler. Halkara gatnaşyklary we taryhy çeşmeleri öwretmegiň täze usullary ulanylýar.",
        facultyId: 3, //9
      },
      {
        name: "Roman-german dilleri we ony okatmagyň usulýeti",
        description:
          "Bu bölüm iňlis, nemes, fransuz we beýleki roman-german dillerini öwredýär. Dil öwretmegiň lingwistik we pedagogiki esaslary öwrenilýär. Talyplar fonetika, grammatikanyň düzümi we terjime işleri boýunça tejribe alýarlar.",
        facultyId: 4, //10
      },
      {
        name: "Rus dili we ony okatmagyň usulýeti",
        description:
          "Rus dili bölümi fonetika, morfologiýa, sintaksis we stilistika boýunça bilim berýär. Talyplar rus dilini öwretmegiň usullaryny özleşdirýärler. Edebiýat we terjime işleri boýunça amaly dersler geçirilýär.",
        facultyId: 4, //11
      },
      {
        name: "Gündogar dilleri we ony okatmagyň usulýeti",
        description:
          "Gündogar dilleri bölümi arap, pars, hytaý, türk we beýleki gündogar dillerini öwredýär. Talyp ýaşlar fonetika, grammatika we leksikologiýa boýunça bilim alýarlar. Dil öwretmegiň häzirki zaman interaktiw usullary ulanylýar.",
        facultyId: 4, //12
      },
      {
        name: "Pedagogika we ony okatmagyň usulýeti",
        description:
          "Bu bölüm pedagogika ylmynyň esaslaryny öwredýär. Bilim bermegiň täze usullary we psihologiýa boýunça bilim berilýär. Talyp ýaşlar mekdep we mekdebe çenli bilim ulgamynda okuw-usuly tejribäni geçirýärler.",
        facultyId: 6, //13
      },
      {
        name: "Türkmen dili we ony okatmagyň usulýeti",

        description:
          "Bu bölüm türkmen diliniň gurluşyny, fonetikasy, grammatikasy we sintaksisini öwretmek bilen meşgullanýar. Talyplar dil öwretmegiň usullaryny, edebiýatyň teoriýasy we amaly terjime işleri bilen tanyşýarlar. Okuw usulyýetleri we interaktiw sapak beriş metodikalary ösdürilýär.",
        facultyId: 5, //14
      },
    ];

    await queryInterface.bulkInsert(
      "tbl_departments",
      departments.map((row) => ({
        ...row,
        createdAt: new Date(),
        updatedAt: new Date(),
      })),
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("tbl_departments", null, {});
  },
};
