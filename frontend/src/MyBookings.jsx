
import { useEffect, useState } from "react";

const API_URL = "https://roomease-backend-wjea.onrender.com/api";

function MyBookings({ user }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const userId = user?._id || user?.id;

  const fetchMyBookings = async () => {
    try {
      setLoading(true);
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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch bookings");
      }

      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchMyBookings();
    }
  }, [userId]);

  const getStatusClass = (status) => {
    switch (status) {
      case "Confirmed":
        return "status-confirmed";
      case "Cancelled":
        return "status-cancelled";
      case "Completed":
        return "status-completed";
      default:
        return "status-pending";
    }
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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel booking");
      }

      alert(data.message);
      await fetchMyBookings();
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <p>Loading your bookings...</p>;
  }

  return (
    <div className="my-bookings">
      <div className="bookings-header">
        <h2>My Bookings</h2>

        <button onClick={fetchMyBookings}>
          Refresh Bookings
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <p>Total Bookings: {bookings.length}</p>

      {bookings.length === 0 ? (
        <p>You haven't made any bookings yet.</p>
      ) : (
        <div className="bookings-grid">
          {bookings.map((booking) => (
            <div className="booking-card" key={booking._id}>
              <h3>
                {booking.roomId?.roomName || "Room Deleted"}
              </h3>

              <p>
                <strong>Room Number:</strong>{" "}
                {booking.roomId?.roomNumber || "N/A"}
              </p>

              <p>
                <strong>Date:</strong> {booking.bookingDate}
              </p>

              <p>
                <strong>Start Time:</strong> {booking.startTime}
              </p>

              <p>
                <strong>End Time:</strong> {booking.endTime}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <span className={getStatusClass(booking.status)}>
                  {booking.status}
                </span>
              </p>

              {(booking.status === "Pending" ||
                booking.status === "Confirmed") && (
                <button
                  className="cancel-my-booking-button"
                  disabled={cancellingId === booking._id}
                  onClick={() => handleCancelBooking(booking._id)}
                >
                  {cancellingId === booking._id
                    ? "Cancelling..."
                    : "Cancel Booking"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;
