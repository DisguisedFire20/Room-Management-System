
import { useEffect, useState } from "react";
import "./AllBookings.css";

const API_URL = "https://roomease-backend-wjea.onrender.com/api";

function AllBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch all bookings
  const fetchAllBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/bookings`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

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

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/bookings/${bookingId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update booking");
      }

      await fetchAllBookings();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // Booking counts
  const counts = {
    All: bookings.length,
    Pending: bookings.filter((b) => b.status === "Pending").length,
    Confirmed: bookings.filter((b) => b.status === "Confirmed").length,
    Completed: bookings.filter((b) => b.status === "Completed").length,
    Cancelled: bookings.filter((b) => b.status === "Cancelled").length,
  };

  // Search and filter bookings
  const filteredBookings = bookings.filter((booking) => {
    const matchesStatus =
      selectedStatus === "All" || booking.status === selectedStatus;

    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (booking.roomId?.roomName || "").toLowerCase().includes(search) ||
      (booking.roomId?.roomNumber || "").toLowerCase().includes(search) ||
      (booking.userId?.name || "").toLowerCase().includes(search) ||
      (booking.userId?.email || "").toLowerCase().includes(search);

    return matchesStatus && matchesSearch;
  });

  // Format booking date
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(`${String(date).slice(0, 10)}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="all-bookings">

      {/* Page Heading */}
      <div className="all-bookings-heading">
        <div>
          <h2>Booking Management</h2>
          <p>Monitor and manage all room reservations.</p>
        </div>

        <button
          className="booking-refresh-button"
          onClick={fetchAllBookings}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="booking-error">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="booking-summary-grid">
        <div className="booking-summary-card total">
          <div>
            <span>Total Bookings</span>
            <h3>{counts.All}</h3>
          </div>
          <div className="summary-icon">▤</div>
        </div>

        <div className="booking-summary-card pending">
          <div>
            <span>Pending</span>
            <h3>{counts.Pending}</h3>
          </div>
          <div className="summary-icon">◷</div>
        </div>

        <div className="booking-summary-card confirmed">
          <div>
            <span>Confirmed</span>
            <h3>{counts.Confirmed}</h3>
          </div>
          <div className="summary-icon">✓</div>
        </div>

        <div className="booking-summary-card completed">
          <div>
            <span>Completed</span>
            <h3>{counts.Completed}</h3>
          </div>
          <div className="summary-icon">★</div>
        </div>
      </div>

      {/* Booking List Container */}
      <div className="booking-management-panel">

        <div className="booking-panel-heading">
          <div>
            <h3>All Reservations</h3>
            <p>
              {filteredBookings.length} booking
              {filteredBookings.length !== 1 ? "s" : ""} displayed
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="booking-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search by room, user or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Status Filters */}
        <div className="booking-status-tabs">
          {["All", "Pending", "Confirmed", "Completed", "Cancelled"].map(
            (status) => (
              <button
                key={status}
                className={
                  selectedStatus === status ? "selected" : ""
                }
                onClick={() => setSelectedStatus(status)}
              >
                {status}
                <span>{counts[status]}</span>
              </button>
            )
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="booking-empty-state">
            Loading bookings...
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredBookings.length === 0 && (
          <div className="booking-empty-state">
            <div className="empty-booking-icon">▤</div>
            <h3>No bookings found</h3>
            <p>
              {searchTerm
                ? "Try changing your search or filters."
                : "There are no bookings in this category yet."}
            </p>
          </div>
        )}

        {/* Booking Cards */}
        {!loading && filteredBookings.length > 0 && (
          <div className="booking-list">
            {filteredBookings.map((booking) => (
              <div className="admin-booking-card" key={booking._id}>

                {/* Card Header */}
                <div className="admin-booking-top">
                  <div className="booking-room-info">
                    <div className="booking-room-icon">▣</div>

                    <div>
                      <h3>
                        {booking.roomId?.roomName || "Room Deleted"}
                      </h3>
                      <span>
                        Room {booking.roomId?.roomNumber || "N/A"}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`admin-booking-status ${(
                      booking.status || "Pending"
                    ).toLowerCase()}`}
                  >
                    {booking.status}
                  </span>
                </div>

                {/* Card Details */}
                <div className="admin-booking-details">

                  <div className="booking-detail-item">
                    <span>BOOKED BY</span>
                    <strong>
                      {booking.userId?.name || "User Deleted"}
                    </strong>
                    <small>
                      {booking.userId?.email || "N/A"}
                    </small>
                  </div>

                  <div className="booking-detail-item">
                    <span>BOOKING DATE</span>
                    <strong>{formatDate(booking.bookingDate)}</strong>
                  </div>

                  <div className="booking-detail-item">
                    <span>TIME SLOT</span>
                    <strong>
                      {booking.startTime} – {booking.endTime}
                    </strong>
                  </div>

                </div>

                {/* Card Footer */}
                <div className="admin-booking-footer">
                  <span className="booking-reference">
                    ID: {booking._id.slice(-8).toUpperCase()}
                  </span>

                  <div className="booking-admin-actions">

                    {booking.status === "Pending" && (
                      <>
                        <button
                          className="confirm-booking-button"
                          disabled={updatingId === booking._id}
                          onClick={() =>
                            handleStatusUpdate(
                              booking._id,
                              "Confirmed"
                            )
                          }
                        >
                          Confirm
                        </button>

                        <button
                          className="cancel-booking-button"
                          disabled={updatingId === booking._id}
                          onClick={() =>
                            handleStatusUpdate(
                              booking._id,
                              "Cancelled"
                            )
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
                            handleStatusUpdate(
                              booking._id,
                              "Completed"
                            )
                          }
                        >
                          Complete
                        </button>

                        <button
                          className="cancel-booking-button"
                          disabled={updatingId === booking._id}
                          onClick={() =>
                            handleStatusUpdate(
                              booking._id,
                              "Cancelled"
                            )
                          }
                        >
                          Cancel
                        </button>
                      </>
                    )}

                    {updatingId === booking._id && (
                      <span className="booking-updating">
                        Updating...
                      </span>
                    )}

                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default AllBookings;
