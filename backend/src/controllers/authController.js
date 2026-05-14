const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { validationResult } = require("express-validator");
const User = require("../models/User");
const { sendResetPasswordEmail, sendVerificationEmail } = require("../utils/emailService");

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, password, role, adminRegistrationKey } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: "Email already exists." });

  const isAdminRequest = role === "admin";
  const canCreateAdmin =
    isAdminRequest &&
    process.env.ADMIN_REGISTRATION_KEY &&
    adminRegistrationKey === process.env.ADMIN_REGISTRATION_KEY;
  const safeRole = canCreateAdmin ? "admin" : "customer";

  const hashedPassword = await bcrypt.hash(password, 12);
  const verificationToken = crypto.randomBytes(20).toString("hex");
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: safeRole,
    emailVerificationToken: verificationToken,
  });
  await sendVerificationEmail({ to: email, token: verificationToken });
  const token = signToken(user);
  return res.status(201).json({ token, user: { id: user._id, name: user.name, email, role: user.role } });
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials." });

  const matched = await bcrypt.compare(password, user.password);
  if (!matched) return res.status(401).json({ message: "Invalid credentials." });

  const token = signToken(user);
  return res.json({
    token,
    user: { id: user._id, name: user.name, email, role: user.role, emailVerified: user.emailVerified },
  });
};

const forgotPassword = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(200).json({ message: "If the email exists, a reset token has been sent." });

  const token = crypto.randomBytes(20).toString("hex");
  user.resetPasswordToken = token;
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();
  await sendResetPasswordEmail({ to: email, token });

  return res.json({ message: "If the email exists, a reset token has been sent." });
};

const resetPassword = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { token, password } = req.body;
  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: new Date() },
  });
  if (!user) return res.status(400).json({ message: "Reset token is invalid or expired." });

  user.password = await bcrypt.hash(password, 12);
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();
  return res.json({ message: "Password has been reset successfully." });
};

const verifyEmail = async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ message: "Verification token is required." });
  const user = await User.findOne({ emailVerificationToken: token });
  if (!user) return res.status(400).json({ message: "Invalid verification token." });

  user.emailVerified = true;
  user.emailVerificationToken = null;
  await user.save();
  return res.json({ message: "Email verified successfully." });
};

module.exports = { register, login, forgotPassword, resetPassword, verifyEmail };
