const express = require("express");
const { body } = require("express-validator");
const {
  createBooking,
  getMyBookings,
  cancelBooking,
  confirmPayment,
} = require("../controllers/bookingController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/my", getMyBookings);
router.post(
  "/",
  [
    body("roomId").isMongoId(),
    body("checkIn").isISO8601(),
    body("checkOut").isISO8601(),
    body("payNow").optional().isBoolean(),
  ],
  createBooking
);
router.patch("/:id/cancel", cancelBooking);
router.post("/confirm-payment", [body("bookingId").isMongoId(), body("paymentIntentId").optional().isString()], confirmPayment);

module.exports = router;
