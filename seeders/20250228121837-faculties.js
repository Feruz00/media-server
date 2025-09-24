"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const faculties = [
      {
        name: "Takyk bilimleri fakulteti", //1
        description:
          "Takyk bilimler fakulteti matematika, fizika, informatika we statistika ugurlary boýunça hünärmenleri taýýarlamak üçin döredilen. Bu fakultetde innowasion usullar arkaly ylmy barlaglar geçirilýär we amaly bilimler berilýär. Talyp ýaşlar täze tehnologiýalar bilen işleşmegi öwrenýärler.",
      },
      {
        name: "Tebigat bilimleri fakulteti", //2
        description:
          "Tebigat bilimleri fakulteti biologiýa, ekologiýa, geografiýa we himiýa ugurlarynda bilim berýär. Bu fakultetde talyplar tebigy prosesleri öwrenýärler, laboratoriýalarda tejribe geçýärler hem-de ekologiýa howpsuzlygy boýunça iş alyp barýarlar. Daşky gurşawy goramak esasy maksatlaryň biridir.",
      },
      {
        name: "Taryh fakulteti", //3
        description:
          "Taryh fakulteti taryh ylymlarynyň dürli ugurlary boýunça hünärmenleri taýýarlaýar. Bu ýerde talyplar Türkmenistanyñ hem-de dünýä taryhyny çuňňur öwrenýärler. Fakultetde arheologik we etnografik barlaglar geçirilýär, şeýle-de taryhy çeşmeleri seljermek öwredilýär.",
      },
      {
        name: "Daşary ýurt dilleri fakulteti", //4
        description:
          "Daşary ýurt dilleri fakulteti iňlis, rus, fransuz, nemes, pars we arap dillerini öwretmek bilen meşgullanýar. Talyp ýaşlar dil biliminiň nazary esaslaryny hem-de amaly ulanylyşyny özleşdirýärler. Bu fakultet diplomatik, terjimeçilik we halkara hyzmatdaşlyk ugurlarynda işlemek üçin hünärmenleri taýýarlaýar.",
      },
      {
        name: "Türkmen dili fakulteti", //5
        description:
          "Türkmen dili fakulteti türkmen diliniň gurluşy, edebiýaty we dilçilik düzgünleri boýunça bilim berýär. Talyp ýaşlar grammatika, fonetika, sintaksis hem-de stilistika derslerini geçýärler. Bu fakultet türkmen edebiýatyny öwrenmek we milli medeniýeti ösdürmek boýunça işleýär.",
      },

      {
        name: "Pedagogika fakulteti", //6
        description:
          "Pedagogika fakulteti mekdep we mekdebe çenli bilim ulgamynda hünärmenleri taýýarlaýar. Bu fakultetde talyplar psihologiýa, pedagogika usulyýetleri, bilim dolandyryşy ýaly dersleri geçýärler. Maksat ýokary derejeli mugallymlary taýýarlamak we bilim beriş prosesiniň hilini ýokarlandyrmakdyr.",
      },
    ];
    await queryInterface.bulkInsert(
      "tbl_faculties",
      faculties.map((row) => ({
        ...row,

        createdAt: new Date(),
        updatedAt: new Date(),
      })),
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("tbl_faculties", null, {});
  },
};
