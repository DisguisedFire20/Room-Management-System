
const express = require("express");
const mongoose = require("mongoose");
const Room = require("../models/Room");

const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// ADD A NEW ROOM - ADMIN ONLY
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const {
      roomName,
      roomNumber,
      capacity,
      location,
      facilities,
      pricePerHour,
    } = req.body;

    if (!roomName || !roomNumber || !capacity || !location) {
      return res.status(400).json({
        message: "Please provide roomName, roomNumber, capacity and location",
      });
    }

    const existingRoom = await Room.findOne({ roomNumber });

    if (existingRoom) {
      return res.status(409).json({
        message: "Room number already exists",
      });
    }

    const room = await Room.create({
      roomName,
      roomNumber,
      capacity,
      location,
      facilities: facilities || [],
      pricePerHour: pricePerHour || 0,
    });

    return res.status(201).json({
      message: "Room added successfully",
      room,
    });
  } catch (error) {
    console.error("Add Room Error:", error);

    return res.status(500).json({
      message: "Failed to add room",
      error: error.message,
    });
  }
});

// GET ALL ROOMS - LOGGED-IN USERS
router.get("/", protect, async (req, res) => {
  try {
    const rooms = await Room.find();

    return res.status(200).json({
      count: rooms.length,
      rooms,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch rooms",
      error: error.message,
    });
  }
});

// GET ROOM BY ID - LOGGED-IN USERS
router.get("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid room ID",
      });
    }

    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    return res.status(200).json(room);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch room",
      error: error.message,
    });
  }
});

// UPDATE ROOM - ADMIN ONLY
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid room ID",
      });
    }

    const updatedRoom = await Room.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedRoom) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    return res.status(200).json({
      message: "Room updated successfully",
      room: updatedRoom,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to update room",
      error: error.message,
    });
  }
});

// DELETE ROOM - ADMIN ONLY
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid room ID",
      });
    }

    const deletedRoom = await Room.findByIdAndDelete(req.params.id);

    if (!deletedRoom) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    return res.status(200).json({
      message: "Room deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete room",
      error: error.message,
    });
  }
});

module.exports = router;
