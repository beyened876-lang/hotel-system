const Stripe = require("stripe");
const { validationResult } = require("express-validator");
const Booking = require("../models/Booking");
const Room = require("../models/Room");
const User = require("../models/User");
const { sendBookingEmail } = require("../utils/emailService");

const stripeKey = process.env.STRIPE_SECRET_KEY || "";
const hasValidStripeKey =
  stripeKey.startsWith("sk_") && !stripeKey.includes("replace_me") && !stripeKey.includes("placeholder");
const stripe = hasValidStripeKey ? new Stripe(stripeKey) : null;

const nightsBetween = (checkIn, checkOut) => {
  const ms = new Date(checkOut) - new Date(checkIn);
  return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
};

const createBooking = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { roomId, checkIn, checkOut, payNow } = req.body;
  const room = await Room.findById(roomId);
  if (!room) return res.status(404).json({ message: "Room not found." });
  if (room.status !== "available") return res.status(400).json({ message: "Room is not available." });

  const overlap = await Booking.findOne({
    room: roomId,
    status: "booked",
    checkIn: { $lt: new Date(checkOut) },
    checkOut: { $gt: new Date(checkIn) },
  });
  if (overlap) return res.status(400).json({ message: "Room already booked for this date range." });

  const nights = nightsBetween(checkIn, checkOut);
  const totalPrice = room.price * nights;

  let paymentStatus = "pending";
  let stripePaymentIntentId = null;
  let clientSecret = null;

  if (payNow) {
    if (!stripe) {
      return res.status(400).json({
        message:
          "Stripe is not configured. Uncheck 'Pay with Stripe' or set a valid STRIPE_SECRET_KEY in backend/.env.",
      });
    }
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(totalPrice * 100),
      currency: "usd",
      metadata: { roomId: room._id.toString(), userId: req.user.id },
    });
    stripePaymentIntentId = intent.id;
    clientSecret = intent.client_secret;
  }

  const booking = await Booking.create({
    user: req.user.id,
    room: roomId,
    checkIn,
    checkOut,
    nights,
    totalPrice,
    paymentStatus,
    stripePaymentIntentId,
  });

  const populated = await booking.populate("room", "name type price");
  const user = await User.findById(req.user.id);
  await sendBookingEmail({ to: user?.email, booking: populated });

  return res.status(201).json({ booking: populated, clientSecret });
};

const confirmPayment = async (req, res) => {
  const { bookingId, paymentIntentId } = req.body;
  const booking = await Booking.findById(bookingId);
  if (!booking) return res.status(404).json({ message: "Booking not found." });
  if (!booking.stripePaymentIntentId) {
    booking.paymentStatus = "pending";
    await booking.save();
    return res.json(booking);
  }
  if (!stripe) return res.status(400).json({ message: "Stripe is not configured." });

  const intent = await stripe.paymentIntents.retrieve(paymentIntentId || booking.stripePaymentIntentId);
  booking.paymentStatus = intent.status === "succeeded" ? "paid" : "failed";
  await booking.save();
  return res.json(booking);
};

const getMyBookings = async (req, res) => {
  const bookings = await Booking.find({ user: req.user.id }).populate("room", "name type price");
  return res.json(bookings);
};

const cancelBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: "Booking not found." });
  if (booking.user.toString() !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not allowed to cancel this booking." });
  }

  booking.status = "cancelled";
  await booking.save();
  return res.json({ message: "Booking cancelled.", booking });
};

module.exports = { createBooking, getMyBookings, cancelBooking, confirmPayment };
