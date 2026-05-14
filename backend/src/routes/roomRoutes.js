const express = require("express");
const { body } = require("express-validator");
const { getRooms, createRoom, updateRoom, deleteRoom } = require("../controllers/roomController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const roomValidation = [
  body("name").trim().notEmpty(),
  body("type").trim().notEmpty(),
  body("price").isFloat({ min: 0 }),
  body("status").optional().isIn(["available", "maintenance"]),
];

router.get("/", getRooms);
router.post("/", protect, authorize("admin"), roomValidation, createRoom);
router.put("/:id", protect, authorize("admin"), updateRoom);
router.delete("/:id", protect, authorize("admin"), deleteRoom);

module.exports = router;
