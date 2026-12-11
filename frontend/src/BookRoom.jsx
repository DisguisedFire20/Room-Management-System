
import { useState } from "react";
import "./Dashboard.css";
import "./BookRoom.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function BookRoom({ user, rooms = [], onBookingCreated, onCancel }) {
  const today = new Date();
  const minimumDate = getDateKey(today);

  const [roomId, setRoomId] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const availableRooms = rooms.filter((room) => room.isAvailable);

  const selectedRoom = availableRooms.find(
    (room) => room._id === roomId
  );

  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();

  const monthName = calendarMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  const isPreviousMonthDisabled =
    year < today.getFullYear() ||
    (year === today.getFullYear() && month <= today.getMonth());

  function changeMonth(direction) {
    setCalendarMonth(
      new Date(year, month + direction, 1)
    );
  }

  function selectDate(day) {
    if (!day) return;

    const selectedDate = new Date(year, month, day);
    const dateKey = getDateKey(selectedDate);

    if (dateKey < minimumDate) return;

    setBookingDate(dateKey);
    setMessage("");
    setMessageType("");
  }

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

                <span className="room-status available">
                  Available
                </span>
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

          <div className="calendar-section">
            <div className="calendar-heading">
              <div>
                <label>Choose Booking Date</label>
                <p>Select today or a future date.</p>
              </div>

              <div className="calendar-navigation">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  disabled={isPreviousMonthDisabled}
                  aria-label="Previous month"
                >
                  &#8249;
                </button>

                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                >
                  &#8250;
                </button>
              </div>
            </div>

            <div className="calendar-month-title">
              {monthName}
            </div>

            <div className="calendar-grid">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                (day) => (
                  <div className="calendar-weekday" key={day}>
                    {day}
                  </div>
                )
              )}

              {calendarDays.map((day, index) => {
                if (!day) {
                  return (
                    <div
                      className="calendar-empty"
                      key={`empty-${index}`}
                    />
                  );
                }

                const date = new Date(year, month, day);
                const dateKey = getDateKey(date);
                const isPast = dateKey < minimumDate;
                const isSelected = bookingDate === dateKey;
                const isToday = dateKey === minimumDate;

                return (
                  <button
                    type="button"
                    key={dateKey}
                    className={[
                      "calendar-day",
                      isPast ? "past-date" : "",
                      isSelected ? "selected-date" : "",
                      isToday ? "today-date" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    disabled={isPast}
                    onClick={() => selectDate(day)}
                    aria-label={date.toLocaleDateString("en-IN", {
                      dateStyle: "full",
                    })}
                    aria-pressed={isSelected}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <div className="calendar-legend">
              <span>
                <span className="legend-dot today-dot"></span>
                Today
              </span>

              <span>
                <span className="legend-dot selected-dot"></span>
                Selected date
              </span>
            </div>

            <div className="selected-date-display">
              <span>SELECTED BOOKING DATE</span>

              <strong>
                {bookingDate
                  ? new Date(
                      `${bookingDate}T00:00:00`
                    ).toLocaleDateString("en-IN", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "Please select a date"}
              </strong>
            </div>

            <input
              type="hidden"
              name="bookingDate"
              value={bookingDate}
            />
          </div>

          <div className="booking-form-divider"></div>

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
            <div
              className={`form-message ${messageType}`}
              role="status"
            >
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
