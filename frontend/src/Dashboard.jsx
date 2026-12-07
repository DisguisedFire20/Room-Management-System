
import { useEffect, useState } from "react";
import "./Dashboard.css";

import AddRoom from "./AddRoom";
import EditRoom from "./EditRoom";
import BookRoom from "./BookRoom";
import MyBookings from "./MyBookings";
import AllBookings from "./AllBookings";

const API_URL = "https://roomease-backend-wjea.onrender.com/api";

function Dashboard({ user, onLogout }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeView, setActiveView] = useState("dashboard");
  const [editingRoom, setEditingRoom] = useState(null);

  const isAdmin = user?.role === "admin";
  const token = localStorage.getItem("token");

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/rooms`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch rooms");
      }

      setRooms(data.rooms || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleRoomAdded = () => {
    fetchRooms();
    setActiveView("rooms");
  };

  const handleRoomUpdated = () => {
    setEditingRoom(null);
    fetchRooms();
  };

  const handleDeleteRoom = async (roomId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this room?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/rooms/${roomId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete room");
      }

      alert("Room deleted successfully!");
      fetchRooms();
    } catch (err) {
      alert(err.message);
    }
  };

  const availableRooms = rooms.filter(
    (room) => room.isAvailable
  ).length;

  const unavailableRooms = rooms.length - availableRooms;

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "▦" },
    { id: "rooms", label: "Rooms", icon: "▣" },
    ...(isAdmin
      ? [
          { id: "addRoom", label: "Add Room", icon: "+" },
          { id: "allBookings", label: "All Bookings", icon: "▤" },
        ]
      : [
          { id: "bookRoom", label: "Book a Room", icon: "+" },
          { id: "myBookings", label: "My Bookings", icon: "▤" },
        ]),
  ];

  const pageTitles = {
    dashboard: "Dashboard",
    rooms: "Meeting Rooms",
    addRoom: "Add New Room",
    bookRoom: "Book a Room",
    myBookings: "My Bookings",
    allBookings: "All Bookings",
  };

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="sidebar-brand">RoomEase</h2>

        <p className="sidebar-heading">MENU</p>

        <div className="sidebar-menu">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar-link ${
                activeView === item.id ? "active" : ""
              }`}
              onClick={() => {
                setActiveView(item.id);
                setEditingRoom(null);
              }}
            >
              <span className="sidebar-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <strong>{user?.name || "User"}</strong>
              <small>{isAdmin ? "Administrator" : "User"}</small>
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

      {/* Main Content */}
      <main className="dashboard-main">

        {/* Header */}
        <header className="dashboard-header">
          <div>
            <h1>{pageTitles[activeView]}</h1>
            <p>Welcome back, {user?.name || "User"}!</p>
          </div>

          <span className="user-role">
            {isAdmin ? "Administrator" : "User"}
          </span>
        </header>

        {/* Dashboard Overview */}
        {activeView === "dashboard" && (
          <>
            <section className="dashboard-stats">
              <div className="stat-card">
                <h3>Total Rooms</h3>
                <p>{loading ? "..." : rooms.length}</p>
              </div>

              <div className="stat-card">
                <h3>Available Rooms</h3>
                <p>{loading ? "..." : availableRooms}</p>
              </div>

              <div className="stat-card">
                <h3>Unavailable Rooms</h3>
                <p>{loading ? "..." : unavailableRooms}</p>
              </div>
            </section>

            <section className="rooms-section">
              <h2>Welcome to RoomEase</h2>
              <p>
                Manage meeting rooms and bookings easily using
                the sidebar menu.
              </p>

              <div className="dashboard-actions">
                <button
                  className="book-room-button"
                  onClick={() =>
                    setActiveView(isAdmin ? "rooms" : "bookRoom")
                  }
                >
                  {isAdmin ? "View Rooms" : "Book a Room"}
                </button>

                <button
                  className="my-bookings-button"
                  onClick={() =>
                    setActiveView(
                      isAdmin ? "allBookings" : "myBookings"
                    )
                  }
                >
                  {isAdmin ? "View All Bookings" : "My Bookings"}
                </button>
              </div>
            </section>
          </>
        )}

        {/* Rooms Section */}
        {activeView === "rooms" && (
          <section className="rooms-section">
            <div className="rooms-section-header">
              <div>
                <h2>Meeting Rooms</h2>
                <p>Browse the rooms available in RoomEase.</p>
              </div>

              {isAdmin && (
                <button
                  className="add-room-button"
                  onClick={() => setActiveView("addRoom")}
                >
                  + Add Room
                </button>
              )}
            </div>

            {editingRoom && isAdmin && (
              <EditRoom
                room={editingRoom}
                onRoomUpdated={handleRoomUpdated}
                onCancel={() => setEditingRoom(null)}
              />
            )}

            {loading && <p>Loading rooms...</p>}

            {error && (
              <p className="error-message">{error}</p>
            )}

            {!loading && !error && rooms.length === 0 && (
              <p>No rooms have been added yet.</p>
            )}

            {!loading && !error && rooms.length > 0 && (
              <div className="rooms-grid">
                {rooms.map((room) => (
                  <div className="room-card" key={room._id}>
                    <div className="room-card-header">
                      <h3>{room.roomName}</h3>

                      <span
                        className={
                          room.isAvailable
                            ? "room-status available"
                            : "room-status unavailable"
                        }
                      >
                        {room.isAvailable
                          ? "Available"
                          : "Unavailable"}
                      </span>
                    </div>

                    <p>
                      <strong>Room Number:</strong> {room.roomNumber}
                    </p>

                    <p>
                      <strong>Capacity:</strong> {room.capacity} people
                    </p>

                    <p>
                      <strong>Location:</strong> {room.location}
                    </p>

                    <p>
                      <strong>Price per Hour:</strong> ₹
                      {room.pricePerHour}
                    </p>

                    <p>
                      <strong>Facilities:</strong>{" "}
                      {room.facilities?.length
                        ? room.facilities.join(", ")
                        : "Not specified"}
                    </p>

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
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Add Room */}
        {activeView === "addRoom" && isAdmin && (
          <section className="rooms-section">
            <AddRoom
              onRoomAdded={handleRoomAdded}
              onCancel={() => setActiveView("rooms")}
            />
          </section>
        )}

        {/* Book a Room */}
        {activeView === "bookRoom" && !isAdmin && (
          <section className="rooms-section">
            <BookRoom
              user={user}
              rooms={rooms}
              onBookingCreated={() => {
                fetchRooms();
                setActiveView("myBookings");
              }}
              onCancel={() => setActiveView("dashboard")}
            />
          </section>
        )}

        {/* My Bookings */}
        {activeView === "myBookings" && !isAdmin && (
          <section className="rooms-section">
            <MyBookings user={user} />
          </section>
        )}

        {/* All Bookings */}
        {activeView === "allBookings" && isAdmin && (
          <section className="rooms-section">
            <AllBookings />
          </section>
        )}

      </main>
    </div>
  );
}

export default Dashboard;
