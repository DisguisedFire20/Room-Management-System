
import { useCallback, useEffect, useState } from "react";
import "./Dashboard.css";

import AddRoom from "./AddRoom";
import EditRoom from "./EditRoom";
import BookRoom from "./BookRoom";
import MyBookings from "./MyBookings";
import AllBookings from "./AllBookings";
import AdminAnalytics from "./AdminAnalytics";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

// Safely read API responses, including empty responses
async function readResponse(response) {
  const text = await response.text();

  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      `Invalid server response (HTTP ${response.status}). Please check the backend.`
    );
  }
}

function Dashboard({ user, onLogout }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeView, setActiveView] = useState("dashboard");
  const [editingRoom, setEditingRoom] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingRoom, setDeletingRoom] = useState(null);

  const isAdmin = user?.role === "admin";
  const token = localStorage.getItem("token");
  const firstName = user?.name?.split(" ")[0] || "User";

  // Fetch rooms
  const fetchRooms = useCallback(async () => {
    if (!API_URL) {
      setError("API URL is missing. Check your Vercel environment variable.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/rooms`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          data?.message || `Unable to fetch rooms. Status: ${response.status}`
        );
      }

      const roomList = Array.isArray(data) ? data : data?.rooms;

      if (!Array.isArray(roomList)) {
        throw new Error("The server did not return a valid room list.");
      }

      setRooms(roomList);
    } catch (err) {
      setError(err.message || "Unable to load rooms.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  // Room added
  const handleRoomAdded = () => {
    fetchRooms();
    setActiveView("rooms");
  };

  // Room updated
  const handleRoomUpdated = () => {
    setEditingRoom(null);
    fetchRooms();
  };

  // Delete room
  const handleDeleteRoom = async (roomId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this room?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingRoom(roomId);

      const response = await fetch(`${API_URL}/rooms/${roomId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          data?.message || `Unable to delete room. Status: ${response.status}`
        );
      }

      alert(data?.message || "Room deleted successfully!");

      await fetchRooms();
    } catch (err) {
      alert(err.message || "Unable to delete room.");
    } finally {
      setDeletingRoom(null);
    }
  };

  // Room statistics
  const availableRooms = rooms.filter(
    (room) => room.isAvailable
  ).length;

  const unavailableRooms = rooms.length - availableRooms;

  // Search rooms
  const filteredRooms = rooms.filter((room) => {
    const search = searchTerm.toLowerCase().trim();

    return (
      room.roomName?.toLowerCase().includes(search) ||
      room.roomNumber?.toLowerCase().includes(search) ||
      room.location?.toLowerCase().includes(search) ||
      room.facilities?.some((facility) =>
        facility.toLowerCase().includes(search)
      )
    );
  });

  // Sidebar menu
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "▦" },
    { id: "rooms", label: "Meeting Rooms", icon: "▣" },

    ...(isAdmin
      ? [
          { id: "addRoom", label: "Add Room", icon: "+" },
          { id: "allBookings", label: "All Bookings", icon: "▤" },
          { id: "analytics", label: "Admin Analytics", icon: "📊" },
        ]
      : [
          { id: "bookRoom", label: "Book a Room", icon: "+" },
          { id: "myBookings", label: "My Bookings", icon: "▤" },
        ]),
  ];

  // Page titles
  const pageTitles = {
    dashboard: "Dashboard",
    rooms: "Meeting Rooms",
    addRoom: "Add New Room",
    bookRoom: "Book a Room",
    myBookings: "My Bookings",
    allBookings: "All Bookings",
    analytics: "Admin Analytics",
  };

  // Change page
  const navigateTo = (view) => {
    setActiveView(view);
    setEditingRoom(null);
    setSearchTerm("");
    setError("");
  };

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand-icon">R</div>
          <div>
            <h2 className="sidebar-brand">RoomEase</h2>
            <span className="brand-subtitle">ROOM MANAGEMENT</span>
          </div>
        </div>

        <p className="sidebar-heading">WORKSPACE</p>

        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar-link ${
                activeView === item.id ? "active" : ""
              }`}
              onClick={() => navigateTo(item.id)}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-help">
          <strong>Workspace Management</strong>
          <p>Manage your rooms and reservations in one place.</p>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="sidebar-user-details">
              <strong>{user?.name || "User"}</strong>
              <small>{isAdmin ? "Administrator" : "Member"}</small>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="logout-button"
          >
            <span className="sidebar-icon">↪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* HEADER */}
        <header className="dashboard-header">
          <div>
            <span className="header-eyebrow">ROOM MANAGEMENT SYSTEM</span>
            <h1>{pageTitles[activeView]}</h1>
            <p>Manage your workspace efficiently.</p>
          </div>

          <div className="header-user">
            <div className="header-user-avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <strong>{user?.name || "User"}</strong>
              <span>{isAdmin ? "Administrator" : "Member"}</span>
            </div>
          </div>
        </header>

        {/* DASHBOARD OVERVIEW */}
        {activeView === "dashboard" && (
          <>
            <section className="welcome-banner">
              <div>
                <span className="welcome-tag">WELCOME TO ROOMEASE</span>
                <h2>Hello, {firstName}!</h2>
                <p>
                  {isAdmin
                    ? "Manage meeting spaces, monitor availability and organize reservations."
                    : "Find meeting spaces and manage your reservations from one place."}
                </p>

                <button
                  className="welcome-button"
                  onClick={() =>
                    navigateTo(isAdmin ? "rooms" : "bookRoom")
                  }
                >
                  {isAdmin ? "Explore Rooms" : "Book a Room"}
                  <span>→</span>
                </button>
              </div>
            </section>

            {/* STATISTICS */}
            <section className="section-heading">
              <div>
                <h2>Workspace Overview</h2>
                <p>Current room availability and statistics.</p>
              </div>

              <button
                className="refresh-button"
                onClick={fetchRooms}
                disabled={loading}
              >
                {loading ? "Refreshing..." : "↻ Refresh"}
              </button>
            </section>

            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}

            <section className="dashboard-stats">
              <div className="stat-card">
                <span className="stat-label">TOTAL ROOMS</span>
                <p className="stat-number">
                  {loading ? "..." : rooms.length}
                </p>
                <span className="stat-description">
                  Registered meeting rooms
                </span>
              </div>

              <div className="stat-card">
                <span className="stat-label">AVAILABLE ROOMS</span>
                <p className="stat-number green-number">
                  {loading ? "..." : availableRooms}
                </p>
                <span className="stat-description">
                  Rooms marked available
                </span>
              </div>

              <div className="stat-card">
                <span className="stat-label">UNAVAILABLE ROOMS</span>
                <p className="stat-number orange-number">
                  {loading ? "..." : unavailableRooms}
                </p>
                <span className="stat-description">
                  Rooms marked unavailable
                </span>
              </div>
            </section>

            {/* QUICK ACTIONS */}
            <section className="section-heading quick-heading">
              <div>
                <h2>Quick Actions</h2>
                <p>Access frequently used features.</p>
              </div>
            </section>

            <section className="quick-actions">
              <button
                className="quick-action-card"
                onClick={() =>
                  navigateTo(isAdmin ? "rooms" : "bookRoom")
                }
              >
                <span className="quick-action-icon">▣</span>
                <span className="quick-action-text">
                  <strong>{isAdmin ? "View Rooms" : "Book a Room"}</strong>
                  <small>
                    {isAdmin
                      ? "Browse and manage rooms"
                      : "Find a meeting space"}
                  </small>
                </span>
                <span className="quick-arrow">→</span>
              </button>

              <button
                className="quick-action-card"
                onClick={() =>
                  navigateTo(isAdmin ? "allBookings" : "myBookings")
                }
              >
                <span className="quick-action-icon">▤</span>
                <span className="quick-action-text">
                  <strong>
                    {isAdmin ? "All Bookings" : "My Bookings"}
                  </strong>
                  <small>
                    {isAdmin
                      ? "Manage room reservations"
                      : "View your reservations"}
                  </small>
                </span>
                <span className="quick-arrow">→</span>
              </button>

              {isAdmin && (
                <button
                  className="quick-action-card"
                  onClick={() => navigateTo("addRoom")}
                >
                  <span className="quick-action-icon">+</span>
                  <span className="quick-action-text">
                    <strong>Add New Room</strong>
                    <small>Register a meeting space</small>
                  </span>
                  <span className="quick-arrow">→</span>
                </button>
              )}

              {isAdmin && (
                <button
                  className="quick-action-card"
                  onClick={() => navigateTo("analytics")}
                >
                  <span className="quick-action-icon">📊</span>
                  <span className="quick-action-text">
                    <strong>Admin Analytics</strong>
                    <small>View booking statistics and trends</small>
                  </span>
                  <span className="quick-arrow">→</span>
                </button>
              )}
            </section>
          </>
        )}

        {/* MEETING ROOMS */}
        {activeView === "rooms" && (
          <section className="rooms-section">
            <div className="rooms-section-header">
              <div>
                <h2>Meeting Rooms</h2>
                <p>Browse and manage your meeting spaces.</p>
              </div>

              {isAdmin && (
                <button
                  className="add-room-button"
                  onClick={() => navigateTo("addRoom")}
                >
                  + Add New Room
                </button>
              )}
            </div>

            {/* SEARCH */}
            <div className="room-search-container">
              <input
                type="search"
                placeholder="Search by room name, number, location or facility..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              {searchTerm && (
                <button
                  className="clear-search"
                  onClick={() => setSearchTerm("")}
                >
                  Clear
                </button>
              )}
            </div>

            {/* EDIT ROOM */}
            {editingRoom && isAdmin && (
              <EditRoom
                room={editingRoom}
                onRoomUpdated={handleRoomUpdated}
                onCancel={() => setEditingRoom(null)}
              />
            )}

            {loading && (
              <p className="loading-message">Loading rooms...</p>
            )}

            {error && (
              <p className="error-message" role="alert">{error}</p>
            )}

            {!loading && !error && rooms.length === 0 && (
              <div className="empty-rooms">
                <h3>No rooms available</h3>
                <p>No meeting rooms have been added yet.</p>
              </div>
            )}

            {!loading && !error && rooms.length > 0 && (
              <>
                <p className="room-results">
                  Showing {filteredRooms.length} of {rooms.length} rooms
                </p>

                {filteredRooms.length === 0 ? (
                  <div className="empty-rooms">
                    <h3>No matching rooms</h3>
                    <p>Try another search term.</p>
                  </div>
                ) : (
                  <div className="rooms-grid">
                    {filteredRooms.map((room) => (
                      <article className="room-card" key={room._id}>
                        <div className="room-card-header">
                          <div>
                            <span className="room-number">
                              {room.roomNumber}
                            </span>
                            <h3>{room.roomName}</h3>
                          </div>

                          <span
                            className={`room-status ${
                              room.isAvailable
                                ? "available"
                                : "unavailable"
                            }`}
                          >
                            {room.isAvailable
                              ? "Available"
                              : "Unavailable"}
                          </span>
                        </div>

                        <div className="room-card-content">
                          <p>
                            <strong>Capacity:</strong>{" "}
                            {room.capacity} people
                          </p>

                          <p>
                            <strong>Location:</strong> {room.location}
                          </p>

                          <p>
                            <strong>Price per hour:</strong>{" "}
                            ₹{room.pricePerHour}
                          </p>

                          <div className="room-facilities">
                            <strong>Facilities</strong>
                            <div className="facility-tags">
                              {room.facilities?.length ? (
                                room.facilities.map((facility, index) => (
                                  <span key={`${facility}-${index}`}>
                                    {facility}
                                  </span>
                                ))
                              ) : (
                                <span>Not specified</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {isAdmin && (
                          <div className="room-admin-actions">
                            <button
                              className="edit-room-button"
                              onClick={() => setEditingRoom(room)}
                            >
                              Edit
                            </button>

                            <button
                              className="delete-room-button"
                              onClick={() => handleDeleteRoom(room._id)}
                              disabled={deletingRoom === room._id}
                            >
                              {deletingRoom === room._id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* ADD ROOM */}
        {activeView === "addRoom" && isAdmin && (
          <section className="rooms-section">
            <AddRoom
              onRoomAdded={handleRoomAdded}
              onCancel={() => navigateTo("rooms")}
            />
          </section>
        )}

        {/* BOOK ROOM */}
        {activeView === "bookRoom" && !isAdmin && (
          <section className="rooms-section">
            <BookRoom
              user={user}
              rooms={rooms}
              onBookingCreated={() => {
                fetchRooms();
                navigateTo("myBookings");
              }}
              onCancel={() => navigateTo("dashboard")}
            />
          </section>
        )}

        {/* MY BOOKINGS */}
        {activeView === "myBookings" && !isAdmin && (
          <section className="rooms-section">
            <MyBookings user={user} />
          </section>
        )}

        {/* ALL BOOKINGS */}
        {activeView === "allBookings" && isAdmin && (
          <section className="rooms-section">
            <AllBookings />
          </section>
        )}

        {/* ADMIN ANALYTICS */}
        {activeView === "analytics" && isAdmin && (
          <section className="rooms-section">
            <AdminAnalytics />
          </section>
        )}

        {/* FOOTER */}
        <footer className="dashboard-footer">
          <span>© {new Date().getFullYear()} RoomEase</span>
          <span>Making room management easier.</span>
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
