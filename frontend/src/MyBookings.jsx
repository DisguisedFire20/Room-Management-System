
import { useEffect, useState } from "react";
import "./Dashboard.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

function MyBookings({ user }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const userId = user?._id || user?.id;

  const readResponse = async (response) => {
    const text = await response.text();

    try {
      return text ? JSON.parse(text) : {};
    } catch {
      throw new Error("The server returned an invalid response.");
    }
  };

  const fetchMyBookings = async () => {
    try {
      setRefreshing(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/bookings/user/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch bookings.");
      }

      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message || "Unable to load bookings.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchMyBookings();
    } else {
      setLoading(false);
    }
  }, [userId]);

  const getStatusClass = (status) => {
    switch ((status || "Pending").toLowerCase()) {
      case "confirmed":
        return "status-confirmed";
      case "cancelled":
        return "status-cancelled";
      case "completed":
        return "status-completed";
      default:
        return "status-pending";
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parts = String(date).split("T")[0].split("-");

    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    return date;
  };

  const handleCancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    try {
      setCancellingId(bookingId);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/bookings/${bookingId}/cancel`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel booking.");
      }

      await fetchMyBookings();
      window.alert(data.message || "Booking cancelled successfully.");
    } catch (err) {
      setError(err.message || "Unable to cancel booking.");
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="bookings-loading">
        <div className="booking-loader"></div>
        <p>Loading your bookings...</p>
      </div>
    );
  }

  return (
    <div className="my-bookings">
      <div className="my-bookings-heading">
        <div>
          <span className="booking-eyebrow">RESERVATION HISTORY</span>
          <h2>My Bookings</h2>
          <p>View and manage all your meeting room reservations.</p>
        </div>

        <button
          className="refresh-bookings-button"
          onClick={fetchMyBookings}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "↻ Refresh Bookings"}
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="booking-summary">
        <div>
          <span>Total Reservations</span>
          <strong>{bookings.length}</strong>
        </div>

        <div>
          <span>Active Bookings</span>
          <strong>
            {
              bookings.filter(
                (booking) =>
                  booking.status === "Pending" ||
                  booking.status === "Confirmed"
              ).length
            }
          </strong>
        </div>

        <div>
          <span>Cancelled</span>
          <strong>
            {
              bookings.filter(
                (booking) => booking.status === "Cancelled"
              ).length
            }
          </strong>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="bookings-empty-state">
          <div className="bookings-empty-icon">▤</div>
          <h3>No bookings yet</h3>
          <p>
            Your meeting room reservations will appear here once you
            make a booking.
          </p>
        </div>
      ) : (
        <>
          <div className="booking-list-heading">
            <h3>Your Reservations</h3>
            <span>{bookings.length} booking(s)</span>
          </div>

          <div className="bookings-grid">
            {bookings.map((booking) => {
              const room = booking.roomId;
              const roomName =
                room && typeof room === "object"
                  ? room.roomName
                  : null;
              const roomNumber =
                room && typeof room === "object"
                  ? room.roomNumber
                  : null;

              return (
                <div className="booking-card" key={booking._id}>
                  <div className="booking-card-top">
                    <div className="booking-room-icon">▣</div>

                    <span
                      className={`booking-status-badge ${getStatusClass(
                        booking.status
                      )}`}
                    >
                      {booking.status || "Pending"}
                    </span>
                  </div>

                  <div className="booking-room-title">
                    <span>MEETING ROOM</span>
                    <h3>{roomName || "Previously booked room"}</h3>
                    <p>
                      Room Number: {roomNumber || "Details unavailable"}
                    </p>
                  </div>

                  <div className="booking-card-divider"></div>

                  <div className="booking-details-grid">
                    <div className="booking-detail-item">
                      <span className="booking-detail-icon">▦</span>
                      <div>
                        <small>Booking Date</small>
                        <strong>{formatDate(booking.bookingDate)}</strong>
                      </div>
                    </div>

                    <div className="booking-detail-item">
                      <span className="booking-detail-icon">◷</span>
                      <div>
                        <small>Start Time</small>
                        <strong>{booking.startTime || "N/A"}</strong>
                      </div>
                    </div>

                    <div className="booking-detail-item">
                      <span className="booking-detail-icon">◷</span>
                      <div>
                        <small>End Time</small>
                        <strong>{booking.endTime || "N/A"}</strong>
                      </div>
                    </div>
                  </div>

                  {(booking.status === "Pending" ||
                    booking.status === "Confirmed") && (
                    <button
                      className="booking-card-cancel-button"
                      disabled={cancellingId === booking._id}
                      onClick={() => handleCancelBooking(booking._id)}
                    >
                      {cancellingId === booking._id
                        ? "Cancelling..."
                        : "Cancel Booking"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default MyBookings;
