const express = require("express");
const { body } = require("express-validator");
const { login, register, forgotPassword, resetPassword, verifyEmail } = require("../controllers/authController");

const router = express.Router();

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required."),
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required."),
    body("password").isLength({ min: 6 }).withMessage("Password must have at least 6 characters."),
    body("role").optional().isIn(["admin", "customer"]).withMessage("Invalid role."),
    body("adminRegistrationKey").optional().isString(),
  ],
  register
);

router.post(
  "/login",
  [
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required."),
    body("password").notEmpty().withMessage("Password is required."),
  ],
  login
);

router.post(
  "/forgot-password",
  [body("email").isEmail().normalizeEmail().withMessage("Valid email is required.")],
  forgotPassword
);

router.post(
  "/reset-password",
  [
    body("token").trim().notEmpty().withMessage("Reset token is required."),
    body("password").isLength({ min: 6 }).withMessage("Password must have at least 6 characters."),
  ],
  resetPassword
);

router.post("/verify-email", [body("token").trim().notEmpty()], verifyEmail);

module.exports = router;
