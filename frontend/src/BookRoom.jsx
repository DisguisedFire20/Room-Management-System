
import { useState } from "react";

const API_URL = "https://roomease-backend-wjea.onrender.com/api";

function BookRoom({ user, rooms, onBookingCreated, onCancel }) {
  const [roomId, setRoomId] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleBooking = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!roomId || !bookingDate || !startTime || !endTime) {
      setMessage("Please fill in all fields.");
      return;
    }

    if (startTime >= endTime) {
      setMessage("End time must be later than start time.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          roomId,
          bookingDate,
          startTime,
          endTime,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      setMessage("Room booked successfully!");

      setRoomId("");
      setBookingDate("");
      setStartTime("");
      setEndTime("");

      if (onBookingCreated) {
        onBookingCreated();
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="booking-form-container">
      <h2>Book a Room</h2>

      <form onSubmit={handleBooking}>
        <label>Select Room</label>

        <select
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          required
        >
          <option value="">Choose a room</option>

          {rooms
            .filter((room) => room.isAvailable)
            .map((room) => (
              <option key={room._id} value={room._id}>
                {room.roomName} - {room.roomNumber}
              </option>
            ))}
        </select>

        <label>Booking Date</label>

        <input
          type="date"
          value={bookingDate}
          onChange={(e) => setBookingDate(e.target.value)}
          min={new Date().toISOString().split("T")[0]}
          required
        />

        <label>Start Time</label>

        <input
          type="time"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          required
        />

        <label>End Time</label>

        <input
          type="time"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          required
        />

        {message && <p>{message}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Booking..." : "Confirm Booking"}
        </button>

        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </form>
    </div>
  );
}

export default BookRoom;
