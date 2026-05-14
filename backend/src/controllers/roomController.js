const { validationResult } = require("express-validator");
const Room = require("../models/Room");
const Booking = require("../models/Booking");

const getRooms = async (req, res) => {
  const { type, status, checkIn, checkOut, search, minPrice, maxPrice, page = 1, limit = 12, sortBy = "createdAt", order = "desc" } =
    req.query;
  const filter = {};
  if (type) filter.type = type;
  if (status) filter.status = status;
  if (search) filter.name = { $regex: search, $options: "i" };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const skip = (Math.max(1, Number(page)) - 1) * Math.max(1, Number(limit));
  const sort = { [sortBy]: order === "asc" ? 1 : -1 };

  const [rooms, total] = await Promise.all([
    Room.find(filter).sort(sort).skip(skip).limit(Math.max(1, Number(limit))),
    Room.countDocuments(filter),
  ]);
  if (!checkIn || !checkOut) return res.json({ items: rooms, total });

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const overlappingBookings = await Booking.find({
    status: "booked",
    $or: [{ checkIn: { $lt: end }, checkOut: { $gt: start } }],
  }).select("room");

  const bookedRoomIds = new Set(overlappingBookings.map((b) => b.room.toString()));
  const calendarRooms = rooms.map((room) => ({
    ...room.toObject(),
    calendarStatus: bookedRoomIds.has(room._id.toString()) ? "booked" : "available",
  }));
  return res.json({ items: calendarRooms, total });
};

const createRoom = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const room = await Room.create(req.body);
  return res.status(201).json(room);
};

const updateRoom = async (req, res) => {
  const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!room) return res.status(404).json({ message: "Room not found." });
  return res.json(room);
};

const deleteRoom = async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) return res.status(404).json({ message: "Room not found." });
  await room.deleteOne();
  return res.json({ message: "Room deleted." });
};

module.exports = { getRooms, createRoom, updateRoom, deleteRoom };
