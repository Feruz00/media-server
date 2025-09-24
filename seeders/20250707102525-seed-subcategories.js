"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const categories = await queryInterface.sequelize.query(
      `SELECT id, title FROM tbl_category;`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    const now = new Date();

    const categoryMap = categories.reduce((map, cat) => {
      map[cat.title] = cat.id;
      return map;
    }, {});

    const subcategorySeeds = [];

    // Technology
    const techSubcats = [
      "AI & Machine Learning",
      "Web Development",
      "Cybersecurity",
      "Mobile Apps",
      "DevOps",
      "Cloud Computing",
      "AR/VR",
      "Blockchain",
      "Game Development",
      "Robotics",
      "IoT",
      "Data Science",
      "Tech Gadgets",
      "Programming Languages",
      "Software Engineering",
      "Tech News",
      "Quantum Computing",
      "Big Data",
      "Operating Systems",
      "UI/UX Design",
    ];
    techSubcats.forEach((title) =>
      subcategorySeeds.push({
        title,
        categoryId: categoryMap["Technology"],
        createdAt: now,
        updatedAt: now,
      })
    );

    // Lifestyle
    const lifestyleSubcats = [
      "Fitness & Nutrition",
      "Travel & Adventure",
      "Home & Garden",
      "Fashion & Style",
      "Mental Health",
      "Relationships",
      "Productivity",
      "Self-care",
      "Hobbies & Crafts",
      "Parenting",
      "Minimalism",
      "Sustainability",
      "Pet Care",
      "Food & Cooking",
      "Mindfulness",
      "Beauty",
      "Interior Design",
      "Personal Finance",
      "Daily Routines",
      "Wellness Trends",
    ];
    lifestyleSubcats.forEach((title) =>
      subcategorySeeds.push({
        title,
        categoryId: categoryMap["Lifestyle"],
        createdAt: now,
        updatedAt: now,
      })
    );

    // Education
    const educationSubcats = [
      "Online Courses",
      "Study Tips",
      "Language Learning",
      "Scholarships",
      "Exam Prep",
      "STEM",
      "E-learning Tools",
      "Career Advice",
      "Academic Research",
      "Education Policy",
      "EdTech",
      "Reading & Literacy",
      "Mathematics",
      "Science Education",
      "Higher Education",
      "Early Childhood",
      "Teaching Methods",
      "School Reviews",
      "Homework Help",
      "Learning Disabilities",
    ];
    educationSubcats.forEach((title) =>
      subcategorySeeds.push({
        title,
        categoryId: categoryMap["Education"],
        createdAt: now,
        updatedAt: now,
      })
    );

    await queryInterface.bulkInsert("tbl_sub_category", subcategorySeeds);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("tbl_sub_category", null, {});
  },
};
