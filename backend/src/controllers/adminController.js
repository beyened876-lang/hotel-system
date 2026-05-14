const Booking = require("../models/Booking");
const Room = require("../models/Room");

const getDashboardStats = async (req, res) => {
  const totalBookings = await Booking.countDocuments({ status: "booked" });
  const paidBookings = await Booking.find({ paymentStatus: "paid", status: "booked" });
  const revenue = paidBookings.reduce((sum, booking) => sum + booking.totalPrice, 0);
  const availableRooms = await Room.countDocuments({ status: "available" });
  const bookedRoomIds = await Booking.distinct("room", { status: "booked" });
  const bookedRooms = bookedRoomIds.length;

  return res.json({
    totalBookings,
    revenue,
    availableRooms,
    bookedRooms,
  });
};

module.exports = { getDashboardStats };
