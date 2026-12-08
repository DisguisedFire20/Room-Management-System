
import { useState } from "react";
import "./Dashboard.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

function BookRoom({ user, rooms = [], onBookingCreated, onCancel }) {
  const [roomId, setRoomId] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const today = new Date();
  const minimumDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const availableRooms = rooms.filter((room) => room.isAvailable);

  const selectedRoom = availableRooms.find(
    (room) => room._id === roomId
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setMessageType("");

    if (!roomId || !bookingDate || !startTime || !endTime) {
      setMessage("Please fill in all fields.");
      setMessageType("error");
      return;
    }

    if (startTime >= endTime) {
      setMessage("End time must be later than start time.");
      setMessageType("error");
      return;
    }

    if (bookingDate < minimumDate) {
      setMessage("Please select today or a future date.");
      setMessageType("error");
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
          userId: user?._id,
          roomId,
          bookingDate,
          startTime,
          endTime,
        }),
      });

      const responseText = await response.text();
      let data = {};

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(
          `Invalid server response (HTTP ${response.status}).`
        );
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to create booking.");
      }

      setMessage("Your room has been booked successfully!");
      setMessageType("success");

      setRoomId("");
      setBookingDate("");
      setStartTime("");
      setEndTime("");

      if (onBookingCreated) {
        onBookingCreated();
      }
    } catch (error) {
      setMessage(
        error.message || "Something went wrong. Please try again."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="book-room-container">
      <div className="booking-page-heading">
        <span className="booking-eyebrow">ROOM RESERVATION</span>
        <h2>Book a Meeting Room</h2>
        <p>Choose your workspace and schedule your meeting.</p>
      </div>

      {availableRooms.length === 0 ? (
        <div className="empty-rooms">
          <h3>No rooms available</h3>
          <p>There are currently no available rooms to book.</p>
          <button
            type="button"
            className="cancel-booking-button"
            onClick={onCancel}
          >
            Back to Dashboard
          </button>
        </div>
      ) : (
        <form className="booking-form" onSubmit={handleSubmit}>
          <div className="booking-form-heading">
            <div className="booking-form-icon">▣</div>
            <div>
              <h3>Reservation Details</h3>
              <p>Enter your preferred room and meeting schedule.</p>
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="roomId">Select Meeting Room</label>
            <select
              id="roomId"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              required
            >
              <option value="">Choose a meeting room</option>
              {availableRooms.map((room) => (
                <option key={room._id} value={room._id}>
                  {room.roomName} - {room.roomNumber}
                </option>
              ))}
            </select>
          </div>

          {selectedRoom && (
            <div className="selected-room-details">
              <div className="selected-room-heading">
                <div>
                  <span>SELECTED WORKSPACE</span>
                  <h3>{selectedRoom.roomName}</h3>
                </div>
                <span className="room-status available">Available</span>
              </div>

              <div className="selected-room-info">
                <p>
                  <strong>Room Number</strong>
                  <span>{selectedRoom.roomNumber}</span>
                </p>
                <p>
                  <strong>Capacity</strong>
                  <span>{selectedRoom.capacity} people</span>
                </p>
                <p>
                  <strong>Location</strong>
                  <span>{selectedRoom.location}</span>
                </p>
                <p>
                  <strong>Price per hour</strong>
                  <span>₹{selectedRoom.pricePerHour}</span>
                </p>
              </div>
            </div>
          )}

          <div className="booking-form-divider"></div>

          <div className="input-group">
            <label htmlFor="bookingDate">Booking Date</label>
            <input
              id="bookingDate"
              type="date"
              min={minimumDate}
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              required
            />
          </div>

          <div className="booking-time-fields">
            <div className="input-group">
              <label htmlFor="startTime">Start Time</label>
              <input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="endTime">End Time</label>
              <input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>

          {message && (
            <div className={`form-message ${messageType}`} role="status">
              {message}
            </div>
          )}

          <div className="booking-form-actions">
            <button
              type="submit"
              className="confirm-booking-button"
              disabled={loading}
            >
              {loading ? "Booking..." : "Confirm Booking"}
            </button>

            <button
              type="button"
              className="cancel-booking-button"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
          </div>

          <p className="booking-security-note">
            Please verify your selected room and schedule before confirming.
          </p>
        </form>
      )}
    </div>
  );
}

export default BookRoom;
