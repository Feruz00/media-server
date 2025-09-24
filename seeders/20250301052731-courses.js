"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const lectures = [
      {
        department: "Matematika we ony okatmagyň usulýeti",
        departmentId: 1,
        lectures: [
          {
            name: "Algebra we Analiz",
            description: "Algebra we analiz usullary boýunça esasy düşünjeler.",
          },
          {
            name: "Geometriýa",
            description: "Edebi we analitiki geometriýanyň esaslary.",
          },
          {
            name: "Statistika",
            description: "Statistika we tötänleýin prosesler boýunça ders.",
          },
          {
            name: "Diferensial we integrial hasap",
            description: "Matematiki analiz boýunça esasy ugurlar.",
          },
          {
            name: "Mugallymçylykda matematiki modelirleme",
            description: "Matematiki modelirlemegiň pedagogik ulanylyşy.",
          },
          {
            name: "Diskret matematika",
            description:
              "Kombinatorika we algoritm teoriýasy boýunça başlangyç bilimler.",
          },
        ],
      },
      {
        departmentId: 2,
        department: "Informatika we ony okatmagyň usulýeti",
        lectures: [
          {
            name: "Algoritmler we maglumat gurluşlary",
            description: "Algoritmleriň we maglumatlaryň netijeli gurluşlary.",
          },
          {
            name: "Programmirlemegiň esaslary",
            description:
              "Python we JavaScript ýaly dillerde programmalaşdyrmak.",
          },
          {
            name: "Maglumatlar binýady",
            description: "SQL we maglumatlar binýady dolandyryş ulgamlary.",
          },
          {
            name: "Web-tehnologiýalar",
            description:
              "HTML, CSS we JavaScript ulanyp web sahypalary döretmek.",
          },
          {
            name: "Sun’ýy intellekt",
            description: "AI we maşyn öwrenmek boýunça giriş kursy.",
          },
          {
            name: "Sanly pedagogika",
            description: "Sanly gurşawda okatmagyň täze usullary.",
          },
        ],
      },
      {
        departmentId: 3,
        department: "Himiýa we ony okatmagyň usulýeti",
        lectures: [
          {
            name: "Anorganiki himiýa",
            description: "Anorganiki maddalaryň häsiýetleri we reaksiýalary.",
          },
          {
            name: "Organiki himiýa",
            description: "Organiki birleşmeleriň gurluşy we reaksiýalary.",
          },
          {
            name: "Fiziki himiýa",
            description: "Himiki termodinamika we kinetika boýunça düşünjeler.",
          },
          {
            name: "Analitik himiýa",
            description: "Himiki analiz we laboratoriýa usullary.",
          },
          {
            name: "Himiki tehnologiyalar",
            description: "Senagatda himiki prosesleriň ulanylyşy.",
          },
          {
            name: "Ekologik himiýa",
            description: "Himiýanyň daşky gurşawa täsiri.",
          },
        ],
      },
      {
        departmentId: 4,
        department: "Fizika we ony okatmagyň usulýeti",
        lectures: [
          {
            name: "Klassiki mehanika",
            description: "Nyýuton kanunlary we dinamikanyň esaslary.",
          },
          {
            name: "Elektromagnetizm",
            description: "Elektrik we magnit meýdanlaryň häsiýetleri.",
          },
          { name: "Optika", description: "Yşyk we optiki hadysalar." },
          {
            name: "Termodinamika",
            description:
              "Energiýanyň saklanyş kanunlary we ýylylygyň täsirleri.",
          },
          {
            name: "Kwant fizika",
            description: "Atom we molekulýar gurluş boýunça giriş kursy.",
          },
          {
            name: "Astrofizika",
            description: "Gözüň ýetýän giňişlikdäki fiziki hadysalar.",
          },
        ],
      },
      {
        departmentId: 5,
        department: "Geografiýa we ony okatmagyň usulýeti",
        lectures: [
          {
            name: "Meteorologiýa we klimatologiýa",
            description: "Howanyň ýagdaýy we global üýtgemeler.",
          },
          {
            name: "Geomorfologiýa",
            description: "Ýer ýüzüniň şekilleniş prosesi.",
          },
          {
            name: "Kartografiýa",
            description: "Kartalaryň düzülmegi we ulanylyşy.",
          },
          {
            name: "Ekologiýa",
            description: "Tebigaty goramak we durnukly ösüş meseleleri.",
          },
          {
            name: "Geoinformatika",
            description: "GIS tehnologiýalary we kartalaşdyrma.",
          },
          {
            name: "Syýahatçylyk geografiýasy",
            description:
              "Syýahatçylyk ugurlary we ýurtlar boýunça maglumatlar.",
          },
        ],
      },
      {
        departmentId: 14,
        department: "Türkmen dili we ony okatmagyň usulýeti",
        lectures: [
          {
            name: "Türkmen diliniň fonetikasy",
            description: "Ses gurluşy we ses kanunlary.",
          },
          {
            name: "Türkmen diliniň sintaksisi",
            description: "Sözlemleriň gurluşy we görnüşleri.",
          },
          {
            name: "Dil öwretmegiň usullary",
            description: "Pedagogik usullar we tejribeler.",
          },
          {
            name: "Edebiýat nazaryýeti",
            description: "Edebiýat janrlary we stilistik aýratynlyklar.",
          },
          {
            name: "Terjime we lingwistik seljerme",
            description: "Terjime usullary we dil gurluşy.",
          },
          {
            name: "Interaktiw okuw metodikalary",
            description: "Tehnologiýalaryň dil öwretmäge täsiri.",
          },
        ],
      },
      {
        departmentId: 11,
        department: "Rus dili we ony okatmagyň usulýeti",
        lectures: [
          {
            name: "Rus diliniň fonetikasy",
            description: "Rus diliniň ses gurluşy we fonologik aýratynlyklary.",
          },
          {
            name: "Rus diliniň sintaksisi",
            description:
              "Söz düzülişiniň aýratynlyklary we grammatik gurluşlar.",
          },
          {
            name: "Edebiýat nazaryýeti",
            description: "Rus edebiýatynyň taryhy we onuň ösüş ugurlary.",
          },
          {
            name: "Terjime we lingwistik seljerme",
            description: "Rus dilinden terjime etmegiň usullary.",
          },
          {
            name: "Didaktika",
            description: "Rus dilini okatmagyň iň täsirli usullary.",
          },
        ],
      },
      {
        departmentId: 9,
        department: "Dünýä taryhy we ony okatmagyň usulýeti",
        lectures: [
          {
            name: "Antik döwür taryhy",
            description: "Gadymy döwletleriň taryhy ösüşi.",
          },
          {
            name: "Orta asyr taryhy",
            description: "Orta asyrlarda dünýäniň syýasy we medeni ösüşi.",
          },
          {
            name: "Täze döwür taryhy",
            description: "XVI-XIX asyrlaryň dünýä taryhy wakalary.",
          },
          {
            name: "XX asyr taryhy",
            description: "XX asyrda bolan esasy syýasy we ykdysady wakalar.",
          },
          {
            name: "Halkara gatnaşyklary taryhy",
            description: "Döwletleriň arasyndaky gatnaşyklaryň ösüşi.",
          },
        ],
      },
      {
        departmentId: 7,
        department: "Biologiýa we ony okatmagyň usulýeti",
        lectures: [
          {
            name: "Genetika",
            description: "Genetikanyň esasy düşünjeleri we kanunlary.",
          },
          {
            name: "Mikrobiologiýa",
            description: "Mikroorganizmler we olaryň biologiki täsiri.",
          },
          {
            name: "Ekologiýa",
            description: "Tebigaty goramak we biologiki köpdürlülik.",
          },
          { name: "Botanika", description: "Ösümlikleriň gurluşy we ösüşi." },
          {
            name: "Zoologiýa",
            description: "Haýwanlaryň gurluşy we biologiýasy.",
          },
          {
            name: "Hüjre biologiýasy",
            description: "Hüjrädäki biokimiki we fiziki prosesler.",
          },
        ],
      },
      {
        departmentId: 8,
        department: "Türkmenistanyň taryhy we ony okatmagyň usulýeti",
        lectures: [
          {
            name: "Türkmen halkynyň döreýşi",
            description: "Türkmen halkynyň gelip çykyşy we taryhy ösüşi.",
          },
          {
            name: "Seljuk döwleti",
            description: "Seljuklaryň hökümdarlygy we olaryň täsiri.",
          },
          {
            name: "Türkmen döwletleriniň taryhy",
            description: "Türkmen döwletleriniň syýasy we medeni ösüşi.",
          },
          {
            name: "XX asyrda Türkmenistan",
            description: "Türkmenistan SSR-iň taryhy we garaşsyzlyk gazanmagy.",
          },
          {
            name: "Milli miras we medeniýet",
            description: "Türkmen halkynyň medeni mirasy we däp-dessurlary.",
          },
        ],
      },
      {
        departmentId: 10,
        department: "Roman-german dilleri we ony okatmagyň usulýeti",
        lectures: [
          {
            name: "Iňlis diliniň fonetikasy",
            description: "Iňlis diliniň ses gurluşy we ses kanunlary.",
          },
          {
            name: "Nemes diliniň sintaksisi",
            description:
              "Nemes dilindäki sözlemleriň gurluşy we grammatik aýratynlyklary.",
          },
          {
            name: "Lingwistik analiz",
            description: "Dilsel seljermeleriň usullary we nazary esaslary.",
          },
          {
            name: "Dil öwretmegiň usullary",
            description: "Roman-german dillerini okatmagyň pedagogik esaslary.",
          },
          {
            name: "Terjime we stilistika",
            description: "Terjime ediş we stilistik aýratynlyklar.",
          },
        ],
      },
      {
        departmentId: 12,
        department: "Gündogar dilleri we ony okatmagyň usulýeti",
        lectures: [
          {
            name: "Arap diliniň fonetikasy",
            description: "Arap dilindäki ses gurluşy we fonetik aýratynlyklar.",
          },
          {
            name: "Hytaý diliniň sintaksisi",
            description:
              "Hytaý dilindäki sözlemleriň gurluşy we grammatik aýratynlyklary.",
          },
          {
            name: "Türk diliniň morfologiýasy",
            description: "Türk diliniň görnüşleri we gurluşy.",
          },
          {
            name: "Gündogar edebiýaty",
            description: "Arap, pars we hytaý edebiýatlarynyň aýratynlyklary.",
          },
          {
            name: "Terjime we leksikografiýa",
            description: "Gündogar dillerinden terjime we sözlük düzmek.",
          },
        ],
      },

      {
        department: "Pedagogika we ony okatmagyň usulýeti",
        departmentId: 13,
        lectures: [
          {
            name: "Bilim bermegiň psihologiýasy",
            description: "Okuw prosesinde psihologiýanyň roly.",
          },
          {
            name: "Didaktika",
            description:
              "Bilim bermegiň usulyýetleri we pedagogik ýörelgeleri.",
          },
          {
            name: "Metodologiýa",
            description: "Okuw prosesini guramagyň ylmy usullary.",
          },
          {
            name: "Öwrediji tehnologiýalar",
            description: "Okuw sapaklarynda täze tehnologiýalary ulanmak.",
          },
          {
            name: "Mugallymçylyk etikasy",
            description: "Mugallymyň etiki borçlary we ýakynlaşma usullary.",
          },
        ],
      },
    ];

    let courses = [];
    let courseUsers = [];
    let courseIdCounter = 1;

    for (const lecture of lectures) {
      // Step 1: find teachers in department
      const teachers = await queryInterface.sequelize.query(
        `SELECT t.id as teacherId, u.id as userId
         FROM tbl_teachers t
         JOIN tbl_users u ON u.teacherId = t.id
         WHERE t.departmentId = :departmentId`,
        {
          replacements: { departmentId: lecture.departmentId },
          type: queryInterface.sequelize.QueryTypes.SELECT,
        }
      );

      if (teachers.length > 0) {
        for (const item of lecture.lectures) {
          const courseData = {
            ...item,
            departmentId: lecture.departmentId,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          courses.push(courseData);

          // Pick 1–2 teachers randomly
          const shuffled = teachers.sort(() => 0.5 - Math.random());
          const selectedTeachers = shuffled.slice(0, 2);

          for (const teacher of selectedTeachers) {
            courseUsers.push({
              courseId: courseIdCounter,
              teacherId: teacher.teacherId,
              createdAt: new Date(),
              updatedAt: new Date(),
            });
          }

          courseIdCounter++;
        }
      }
    }

    await queryInterface.bulkInsert("tbl_courses", courses);
    await queryInterface.bulkInsert("tbl_course_user", courseUsers);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("tbl_course_user", null, {});
    await queryInterface.bulkDelete("tbl_courses", null, {});
  },
};
