
import { useEffect, useState } from "react";
import "./AllBookings.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

function AllBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const readResponse = async (response) => {
    const text = await response.text();

    try {
      return text ? JSON.parse(text) : {};
    } catch {
      throw new Error("The server returned an invalid response.");
    }
  };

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

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch bookings.");
      }

      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message || "Unable to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllBookings();
  }, []);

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

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Unable to update booking.");
      }

      await fetchAllBookings();
    } catch (err) {
      setError(err.message || "Unable to update booking.");
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = {
    All: bookings.length,
    Pending: bookings.filter((b) => b.status === "Pending").length,
    Confirmed: bookings.filter((b) => b.status === "Confirmed").length,
    Completed: bookings.filter((b) => b.status === "Completed").length,
    Cancelled: bookings.filter((b) => b.status === "Cancelled").length,
  };

  const filteredBookings = bookings.filter((booking) => {
    const matchesStatus =
      selectedStatus === "All" || booking.status === selectedStatus;

    const search = searchTerm.toLowerCase();

    const room = booking.roomId;
    const user = booking.userId;

    const matchesSearch = [
      room?.roomName,
      room?.roomNumber,
      user?.name,
      user?.email,
    ].some((value) =>
      String(value || "").toLowerCase().includes(search)
    );

    return matchesStatus && matchesSearch;
  });

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(`${String(date).slice(0, 10)}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="all-bookings">
      <div className="all-bookings-heading">
        <div>
          <span className="booking-eyebrow">ADMINISTRATION</span>
          <h2>Booking Management</h2>
          <p>Monitor and manage all room reservations.</p>
        </div>

        <button
          className="booking-refresh-button"
          onClick={fetchAllBookings}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      {error && <div className="booking-error">{error}</div>}

      <div className="booking-summary-grid">
        {[
          { label: "Total Bookings", value: counts.All, type: "total", icon: "▤" },
          { label: "Pending", value: counts.Pending, type: "pending", icon: "◷" },
          { label: "Confirmed", value: counts.Confirmed, type: "confirmed", icon: "✓" },
          { label: "Completed", value: counts.Completed, type: "completed", icon: "★" },
        ].map((item) => (
          <div className={`booking-summary-card ${item.type}`} key={item.type}>
            <div>
              <span>{item.label}</span>
              <h3>{item.value}</h3>
            </div>
            <div className="summary-icon">{item.icon}</div>
          </div>
        ))}
      </div>

      <div className="booking-management-panel">
        <div className="booking-panel-heading">
          <div>
            <h3>All Reservations</h3>
            <p>
              {filteredBookings.length} booking(s) displayed
            </p>
          </div>
        </div>

        <div className="booking-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search by room, user or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="booking-status-tabs">
          {["All", "Pending", "Confirmed", "Completed", "Cancelled"].map(
            (status) => (
              <button
                key={status}
                className={selectedStatus === status ? "selected" : ""}
                onClick={() => setSelectedStatus(status)}
              >
                {status}
                <span>{counts[status]}</span>
              </button>
            )
          )}
        </div>

        {loading && (
          <div className="booking-empty-state">
            Loading bookings...
          </div>
        )}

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

        {!loading && filteredBookings.length > 0 && (
          <div className="booking-list">
            {filteredBookings.map((booking) => {
              const room = booking.roomId;
              const bookedUser = booking.userId;
              const status = booking.status || "Pending";

              return (
                <div className="admin-booking-card" key={booking._id}>
                  <div className="admin-booking-top">
                    <div className="booking-room-info">
                      <div className="booking-room-icon">▣</div>
                      <div>
                        <h3>
                          {room?.roomName || "Previously booked room"}
                        </h3>
                        <span>
                          Room {room?.roomNumber || "Details unavailable"}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`admin-booking-status ${status.toLowerCase()}`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="admin-booking-details">
                    <div className="booking-detail-item">
                      <span>BOOKED BY</span>
                      <strong>{bookedUser?.name || "User Deleted"}</strong>
                      <small>{bookedUser?.email || "N/A"}</small>
                    </div>

                    <div className="booking-detail-item">
                      <span>BOOKING DATE</span>
                      <strong>{formatDate(booking.bookingDate)}</strong>
                    </div>

                    <div className="booking-detail-item">
                      <span>TIME SLOT</span>
                      <strong>
                        {booking.startTime || "N/A"} – {booking.endTime || "N/A"}
                      </strong>
                    </div>
                  </div>

                  <div className="admin-booking-footer">
                    <span className="booking-reference">
                      ID: {String(booking._id).slice(-8).toUpperCase()}
                    </span>

                    <div className="booking-admin-actions">
                      {status === "Pending" && (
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

                      {status === "Confirmed" && (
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
                        <span className="booking-updating">Updating...</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default AllBookings;
