
import { useEffect, useMemo, useState } from "react";
import "./AdminAnalytics.css";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

function AdminAnalytics() {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!API_URL) {
        throw new Error("API URL is missing.");
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [bookingResponse, roomResponse] = await Promise.all([
        fetch(`${API_URL}/bookings`, { headers }),
        fetch(`${API_URL}/rooms`, { headers }),
      ]);

      const [bookingData, roomData] = await Promise.all([
        bookingResponse.json(),
        roomResponse.json(),
      ]);

      if (!bookingResponse.ok) {
        throw new Error(
          bookingData?.message || "Unable to load bookings."
        );
      }

      if (!roomResponse.ok) {
        throw new Error(
          roomData?.message || "Unable to load rooms."
        );
      }

      const bookingList = Array.isArray(bookingData)
        ? bookingData
        : bookingData?.bookings;

      const roomList = Array.isArray(roomData)
        ? roomData
        : roomData?.rooms;

      if (!Array.isArray(bookingList) || !Array.isArray(roomList)) {
        throw new Error("Invalid data received from the server.");
      }

      setBookings(bookingList);
      setRooms(roomList);
    } catch (err) {
      setError(err.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const statistics = useMemo(() => {
    const total = bookings.length;

    const confirmed = bookings.filter(
      (booking) => booking.status === "Confirmed"
    ).length;

    const pending = bookings.filter(
      (booking) => booking.status === "Pending"
    ).length;

    const cancelled = bookings.filter(
      (booking) => booking.status === "Cancelled"
    ).length;

    const completed = bookings.filter(
      (booking) => booking.status === "Completed"
    ).length;

    const active = bookings.filter(
      (booking) => booking.status !== "Cancelled"
    );

    const roomsWithBookings = new Set(
      active.map((booking) => {
        const room = booking.roomId;
        return typeof room === "object" ? room?._id : room;
      }).filter(Boolean)
    ).size;

    return {
      total,
      confirmed,
      pending,
      cancelled,
      completed,
      roomsWithBookings,
    };
  }, [bookings]);

  const monthlyBookings = useMemo(() => {
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);

      const monthBookings = bookings.filter((booking) => {
        const bookingDate = new Date(
          booking.createdAt || booking.bookingDate
        );

        return (
          !Number.isNaN(bookingDate.getTime()) &&
          bookingDate.getMonth() === date.getMonth() &&
          bookingDate.getFullYear() === date.getFullYear()
        );
      }).length;

      months.push({
        name: date.toLocaleString("en-IN", { month: "short" }),
        count: monthBookings,
      });
    }

    return months;
  }, [bookings]);

  const popularRooms = useMemo(() => {
    const roomCounts = {};

    bookings
      .filter((booking) => booking.status !== "Cancelled")
      .forEach((booking) => {
        const room = booking.roomId;
        const roomId =
          typeof room === "object" ? room?._id : room;

        if (roomId) {
          roomCounts[roomId] = (roomCounts[roomId] || 0) + 1;
        }
      });

    return rooms
      .map((room) => ({
        ...room,
        bookingCount: roomCounts[room._id] || 0,
      }))
      .sort((a, b) => b.bookingCount - a.bookingCount)
      .slice(0, 5);
  }, [bookings, rooms]);

  const maxMonthlyBookings = Math.max(
    ...monthlyBookings.map((month) => month.count),
    1
  );

  if (loading) {
    return (
      <div className="analytics-loading">
        Loading analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="analytics-error">
        <p>{error}</p>
        <button onClick={fetchAnalytics}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="admin-analytics">

      {/* PAGE HEADER */}
      <div className="analytics-header">
        <div>
          <h2>Analytics Overview</h2>
          <p>Monitor room bookings and workspace activity.</p>
        </div>

        <button
          className="analytics-refresh"
          onClick={fetchAnalytics}
        >
          ↻ Refresh Data
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <section className="analytics-stats">

        <article className="analytics-card">
          <div className="analytics-card-icon blue">▤</div>
          <span>Total Bookings</span>
          <h3>{statistics.total}</h3>
          <small>All recorded bookings</small>
        </article>

        <article className="analytics-card">
          <div className="analytics-card-icon green">✓</div>
          <span>Confirmed Bookings</span>
          <h3>{statistics.confirmed}</h3>
          <small>Approved reservations</small>
        </article>

        <article className="analytics-card">
          <div className="analytics-card-icon orange">◷</div>
          <span>Pending Bookings</span>
          <h3>{statistics.pending}</h3>
          <small>Awaiting approval</small>
        </article>

        <article className="analytics-card">
          <div className="analytics-card-icon red">✕</div>
          <span>Cancelled Bookings</span>
          <h3>{statistics.cancelled}</h3>
          <small>Cancelled reservations</small>
        </article>

      </section>

      {/* SECONDARY STATISTICS */}
      <section className="analytics-stats secondary-stats">

        <article className="analytics-card">
          <div className="analytics-card-icon purple">✓</div>
          <span>Completed Bookings</span>
          <h3>{statistics.completed}</h3>
          <small>Completed reservations</small>
        </article>

        <article className="analytics-card">
          <div className="analytics-card-icon blue">▣</div>
          <span>Total Meeting Rooms</span>
          <h3>{rooms.length}</h3>
          <small>Registered rooms</small>
        </article>

        <article className="analytics-card">
          <div className="analytics-card-icon green">▥</div>
          <span>Rooms with Bookings</span>
          <h3>{statistics.roomsWithBookings}</h3>
          <small>Rooms with at least one non-cancelled booking</small>
        </article>

      </section>

      {/* BOOKING STATUS */}
      <section className="analytics-panel">
        <div className="analytics-panel-heading">
          <div>
            <h3>Booking Status</h3>
            <p>Distribution of all booking requests.</p>
          </div>
        </div>

        {[
          {
            label: "Confirmed",
            count: statistics.confirmed,
            className: "confirmed-bar",
          },
          {
            label: "Pending",
            count: statistics.pending,
            className: "pending-bar",
          },
          {
            label: "Cancelled",
            count: statistics.cancelled,
            className: "cancelled-bar",
          },
          {
            label: "Completed",
            count: statistics.completed,
            className: "completed-bar",
          },
        ].map((item) => {
          const percentage = statistics.total
            ? (item.count / statistics.total) * 100
            : 0;

          return (
            <div className="status-row" key={item.label}>
              <div className="status-row-info">
                <span>{item.label}</span>
                <strong>{item.count}</strong>
              </div>

              <div className="status-track">
                <div
                  className={`status-fill ${item.className}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </section>

      {/* MONTHLY BOOKINGS */}
      <section className="analytics-panel">
        <div className="analytics-panel-heading">
          <div>
            <h3>Monthly Booking Trends</h3>
            <p>Bookings created during the last six months.</p>
          </div>
        </div>

        <div className="monthly-chart">
          {monthlyBookings.map((month) => (
            <div className="chart-column" key={month.name}>
              <span className="chart-value">{month.count}</span>

              <div className="chart-bar-container">
                <div
                  className="chart-bar"
                  style={{
                    height: `${
                      (month.count / maxMonthlyBookings) * 100
                    }%`,
                  }}
                />
              </div>

              <span className="chart-month">{month.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* POPULAR ROOMS */}
      <section className="analytics-panel popular-rooms-panel">
        <div className="analytics-panel-heading">
          <div>
            <h3>Popular Meeting Rooms</h3>
            <p>Rooms ranked by non-cancelled bookings.</p>
          </div>
        </div>

        {popularRooms.length === 0 ? (
          <p className="analytics-empty">
            No room booking data available yet.
          </p>
        ) : (
          <div className="popular-rooms-list">
            {popularRooms.map((room, index) => (
              <div className="popular-room-row" key={room._id}>
                <div className="popular-room-rank">
                  {index + 1}
                </div>

                <div className="popular-room-details">
                  <strong>{room.roomName}</strong>
                  <small>Room {room.roomNumber}</small>
                </div>

                <span className="popular-room-count">
                  {room.bookingCount} bookings
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

export default AdminAnalytics;
