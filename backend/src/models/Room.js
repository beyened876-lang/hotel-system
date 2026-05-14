const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, default: "" },
    status: { type: String, enum: ["available", "maintenance"], default: "available" },
    capacity: { type: Number, default: 2, min: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Room", roomSchema);
