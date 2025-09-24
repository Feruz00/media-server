const { body } = require("express-validator");

const createUserValidation = [
  body("username")
    .optional() // Username is optional
    .trim()
    .isLength({ min: 4, max: 20 })
    .withMessage("Username must be between 4 and 20 characters"),

  body("fullName")
    .trim()
    .isLength({ min: 4, max: 20 })
    .notEmpty()
    .withMessage("You must add fullName"),

  body("password")
    .trim()
    .isLength({ min: 4, max: 20 })
    .notEmpty()
    .withMessage("You must supply a password"),

  body("jobName")
    .trim()
    .isLength({ min: 4, max: 20 })
    .notEmpty()
    .withMessage("You must add a job name"),

  body("role")
    .trim()
    .isIn(["admin", "admin", "user"]) // Restrict values to these options
    .notEmpty()
    .withMessage("You must add a valid role"),

  body("jobType")
    .trim()
    .isIn(["teacher", "student"]) // Restrict values to these options
    .notEmpty()
    .withMessage("You must add a valid jobType"),
];

const updateUserValidation = [
  body("username")
    .optional() // Optional field
    .trim()
    .isLength({ min: 4, max: 20 })
    .withMessage("Username must be between 4 and 20 characters"),

  body("fullName")
    .optional() // Optional field
    .trim()
    .isLength({ min: 4, max: 20 })
    .withMessage("Full name must be between 4 and 20 characters"),

  body("password")
    .optional() // Optional field
    .trim()
    .isLength({ min: 4, max: 20 })
    .withMessage("Password must be between 4 and 20 characters"),

  body("jobName")
    .optional() // Optional field
    .trim()
    .isLength({ min: 4, max: 20 })
    .withMessage("Job name must be between 4 and 20 characters"),

  body("role")
    .optional() // Optional field
    .trim()
    .isIn(["admin", "admin", "user"]) // Restrict values to these options
    .withMessage("Role must be either 'admin', 'admin', or 'user'"),

  body("jobType")
    .optional() // Optional field
    .trim()
    .isIn(["teacher", "student"]) // Restrict values to these options
    .withMessage("Job type must be either 'teacher' or 'student'"),
];
module.exports = { createUserValidation, updateUserValidation };
