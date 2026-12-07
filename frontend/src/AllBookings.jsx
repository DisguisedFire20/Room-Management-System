
import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

function AllBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("All");

  // Fetch all bookings
  const fetchAllBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/bookings`);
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
    fetchAllBookings();
  }, []);

  // Update booking status
  const handleStatusUpdate = async (bookingId, status) => {
    try {
      setUpdatingId(bookingId);
      setError("");

      const response = await fetch(
        `${API_URL}/bookings/${bookingId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update booking");
      }

      alert(data.message);
      await fetchAllBookings();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter bookings based on selected status
  const filteredBookings =
    selectedStatus === "All"
      ? bookings
      : bookings.filter(
          (booking) => booking.status === selectedStatus
        );

  if (loading) {
    return <p>Loading all bookings...</p>;
  }

  return (
    <div className="all-bookings">
      <h2>All Bookings</h2>

      <p>Total Bookings: {bookings.length}</p>

      {error && <p className="error-message">{error}</p>}

      {/* Booking Status Filters */}
      <div className="booking-filters">
        {["All", "Pending", "Confirmed", "Cancelled", "Completed"].map(
          (status) => (
            <button
              key={status}
              className={
                selectedStatus === status ? "active-filter" : ""
              }
              onClick={() => setSelectedStatus(status)}
            >
              {status}
              {" "}
              (
              {status === "All"
                ? bookings.length
                : bookings.filter(
                    (booking) => booking.status === status
                  ).length}
              )
            </button>
          )
        )}
      </div>

      {/* Display Filtered Bookings */}
      {filteredBookings.length === 0 ? (
        <p>No {selectedStatus === "All" ? "" : selectedStatus.toLowerCase() + " "}bookings found.</p>
      ) : (
        <div className="bookings-grid">
          {filteredBookings.map((booking) => (
            <div className="booking-card" key={booking._id}>
              <h3>{booking.roomId?.roomName || "Room Deleted"}</h3>

              <p>
                <strong>Room Number:</strong>{" "}
                {booking.roomId?.roomNumber || "N/A"}
              </p>

              <p>
                <strong>User:</strong>{" "}
                {booking.userId?.name || "User Deleted"}
              </p>

              <p>
                <strong>Email:</strong>{" "}
                {booking.userId?.email || "N/A"}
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
                <strong>Status:</strong> {booking.status}
              </p>

              {/* Booking Status Buttons */}
              <div className="booking-admin-actions">
                {booking.status === "Pending" && (
                  <>
                    <button
                      className="confirm-booking-button"
                      disabled={updatingId === booking._id}
                      onClick={() =>
                        handleStatusUpdate(booking._id, "Confirmed")
                      }
                    >
                      Confirm
                    </button>

                    <button
                      className="cancel-booking-button"
                      disabled={updatingId === booking._id}
                      onClick={() =>
                        handleStatusUpdate(booking._id, "Cancelled")
                      }
                    >
                      Cancel
                    </button>
                  </>
                )}

                {booking.status === "Confirmed" && (
                  <>
                    <button
                      className="complete-booking-button"
                      disabled={updatingId === booking._id}
                      onClick={() =>
                        handleStatusUpdate(booking._id, "Completed")
                      }
                    >
                      Complete
                    </button>

                    <button
                      className="cancel-booking-button"
                      disabled={updatingId === booking._id}
                      onClick={() =>
                        handleStatusUpdate(booking._id, "Cancelled")
                      }
                    >
                      Cancel
                    </button>
                  </>
                )}

                {updatingId === booking._id && (
                  <p>Updating status...</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AllBookings;
