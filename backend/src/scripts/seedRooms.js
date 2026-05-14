const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const Room = require("../models/Room");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const seedRooms = [
  {
    name: "Deluxe Ocean View",
    type: "deluxe",
    price: 180,
    description: "Spacious deluxe room with balcony and ocean view.",
    status: "available",
    capacity: 2,
  },
  {
    name: "Executive City Suite",
    type: "suite",
    price: 260,
    description: "Premium suite with living area and city skyline view.",
    status: "available",
    capacity: 4,
  },
  {
    name: "Standard Cozy Room",
    type: "standard",
    price: 110,
    description: "Comfortable standard room ideal for short stays.",
    status: "available",
    capacity: 2,
  },
  {
    name: "Family Comfort Room",
    type: "standard",
    price: 145,
    description: "Family-friendly room with extra beds and workspace.",
    status: "available",
    capacity: 4,
  },
  {
    name: "Presidential Signature Suite",
    type: "suite",
    price: 420,
    description: "Luxury suite with private lounge and premium amenities.",
    status: "available",
    capacity: 5,
  },
  {
    name: "Deluxe Garden Retreat",
    type: "deluxe",
    price: 170,
    description: "Quiet deluxe room overlooking the garden courtyard.",
    status: "maintenance",
    capacity: 2,
  },
];

const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI missing. Please configure backend/.env first.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  await Room.deleteMany({});
  await Room.insertMany(seedRooms);
  console.log(`Seeded ${seedRooms.length} rooms successfully.`);
  await mongoose.connection.close();
};

run().catch(async (error) => {
  console.error("Room seeding failed:", error.message);
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
  process.exit(1);
});
