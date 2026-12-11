
const express = require("express");
const mongoose = require("mongoose");

const Booking = require("../models/Booking");
const Room = require("../models/Room");

const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// CREATE BOOKING (LOGIN REQUIRED)
router.post("/", protect, async (req, res) => {
  try {
    const { roomId, bookingDate, startTime, endTime } = req.body;

    // Get user ID from verified JWT
    const userId = req.user._id;

    // Validate required fields
    if (!roomId || !bookingDate || !startTime || !endTime) {
      return res.status(400).json({
        message: "Please provide all booking details",
      });
    }

    // Validate room ID
    if (!mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(400).json({
        message: "Invalid room ID",
      });
    }

    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)) {
      return res.status(400).json({
        message: "Please enter a valid booking date",
      });
    }

    const [year, month, day] = bookingDate.split("-").map(Number);
    const parsedDate = new Date(Date.UTC(year, month - 1, day));

    if (
      parsedDate.getUTCFullYear() !== year ||
      parsedDate.getUTCMonth() !== month - 1 ||
      parsedDate.getUTCDate() !== day
    ) {
      return res.status(400).json({
        message: "Please enter a valid booking date",
      });
    }

    // Validate time format
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
      return res.status(400).json({
        message: "Please enter valid times",
      });
    }

    // Validate time range
    if (startTime >= endTime) {
      return res.status(400).json({
        message: "End time must be later than start time",
      });
    }

    // Find room
    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    if (!room.isAvailable) {
      return res.status(400).json({
        message: "This room is not available",
      });
    }

    // Check overlapping bookings
    const existingBooking = await Booking.findOne({
      roomId,
      bookingDate,
      status: { $ne: "Cancelled" },
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
    });

    if (existingBooking) {
      return res.status(409).json({
        message:
          "This room is already booked for the selected time",
      });
    }

    // Create booking
    const booking = await Booking.create({
      userId,
      roomId,
      bookingDate,
      startTime,
      endTime,
    });

    return res.status(201).json({
      message: "Room booked successfully",
      booking,
    });
  } catch (error) {
    console.error("Create booking error:", error);

    return res.status(500).json({
      message: "Unable to create booking",
    });
  }
});

// GET BOOKINGS FOR LOGGED-IN USER ONLY
router.get("/user/:userId", protect, async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    // Verify ownership
    if (req.user._id.toString() !== userId) {
      return res.status(403).json({
        message: "You can only view your own bookings",
      });
    }

    const bookings = await Booking.find({
      userId: req.user._id,
    })
      .populate("roomId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Fetch user bookings error:", error);

    return res.status(500).json({
      message: "Unable to fetch bookings",
    });
  }
});

// GET ALL BOOKINGS (ADMIN ONLY)
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("userId", "name email")
      .populate("roomId", "roomName roomNumber location")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Fetch all bookings error:", error);

    return res.status(500).json({
      message: "Unable to fetch bookings",
    });
  }
});

// UPDATE BOOKING STATUS (ADMIN ONLY)
router.put("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Cancelled",
      "Completed",
    ];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid booking status",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    // Check conflicts before reactivating a booking
    if (status === "Pending" || status === "Confirmed") {
      const conflictingBooking = await Booking.findOne({
        _id: { $ne: id },
        roomId: booking.roomId,
        bookingDate: booking.bookingDate,
        status: { $ne: "Cancelled" },
        startTime: { $lt: booking.endTime },
        endTime: { $gt: booking.startTime },
      });

      if (conflictingBooking) {
        return res.status(409).json({
          message:
            "Cannot update booking. This room already has another booking for the selected time.",
        });
      }
    }

    booking.status = status;
    await booking.save();

    return res.status(200).json({
      message: "Booking status updated successfully",
      booking,
    });
  } catch (error) {
    console.error("Update booking status error:", error);

    return res.status(500).json({
      message: "Unable to update booking status",
    });
  }
});

// CANCEL OWN BOOKING (LOGIN REQUIRED)
router.put("/:id/cancel", protect, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    // Verify booking ownership
    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You can only cancel your own bookings",
      });
    }

    if (booking.status === "Cancelled") {
      return res.status(400).json({
        message: "This booking is already cancelled",
      });
    }

    if (booking.status === "Completed") {
      return res.status(400).json({
        message: "Completed bookings cannot be cancelled",
      });
    }

    booking.status = "Cancelled";
    await booking.save();

    return res.status(200).json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    console.error("Cancel booking error:", error);

    return res.status(500).json({
      message: "Unable to cancel booking",
    });
  }
});

module.exports = router;
