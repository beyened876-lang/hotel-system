const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: process.env.SMTP_USER
    ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      }
    : undefined,
});

const sendEmail = async ({ to, subject, text }) => {
  // Keep app working even when SMTP isn't configured.
  if (!process.env.SMTP_HOST || !to) return;
  await transporter.sendMail({
    from: process.env.SMTP_FROM || "hotel-system@example.com",
    to,
    subject,
    text,
  });
};

const sendBookingEmail = async ({ to, booking }) =>
  sendEmail({
    to,
    subject: "Booking Confirmation",
    text: `Your booking is confirmed.\nRoom: ${booking.room.name}\nCheck-in: ${booking.checkIn}\nCheck-out: ${booking.checkOut}\nStatus: ${booking.paymentStatus}`,
  });

const sendVerificationEmail = async ({ to, token }) =>
  sendEmail({
    to,
    subject: "Verify Your Email",
    text: `Please verify your email using this token: ${token}`,
  });

const sendResetPasswordEmail = async ({ to, token }) =>
  sendEmail({
    to,
    subject: "Reset Your Password",
    text: `Use this token to reset your password: ${token}. This token expires in 30 minutes.`,
  });

module.exports = { sendBookingEmail, sendVerificationEmail, sendResetPasswordEmail };
