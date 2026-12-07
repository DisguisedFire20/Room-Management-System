
import { useEffect, useState } from "react";
import "./Dashboard.css";

import AddRoom from "./AddRoom";
import EditRoom from "./EditRoom";
import BookRoom from "./BookRoom";
import MyBookings from "./MyBookings";
import AllBookings from "./AllBookings";

const API_URL = "http://localhost:5000/api";

function Dashboard({ user, onLogout }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddRoom, setShowAddRoom] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showMyBookings, setShowMyBookings] = useState(false);
  const [showAllBookings, setShowAllBookings] = useState(false);

  const isAdmin = user?.role === "admin";
  const token = localStorage.getItem("token");

  // Fetch rooms with JWT authentication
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

  // Add room
  const handleRoomAdded = () => {
    setShowAddRoom(false);
    fetchRooms();
  };

  // Update room
  const handleRoomUpdated = () => {
    setEditingRoom(null);
    fetchRooms();
  };

  // Delete room with JWT authentication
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

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>RoomEase</h2>

        <div className="sidebar-menu">
          <p>Dashboard</p>
          <p>Rooms</p>

          {isAdmin ? (
            <p
              onClick={() => {
                setShowAllBookings(!showAllBookings);
                setShowAddRoom(false);
                setEditingRoom(null);
              }}
            >
              All Bookings
            </p>
          ) : (
            <p
              onClick={() => {
                setShowMyBookings(!showMyBookings);
                setShowBookingForm(false);
              }}
            >
              My Bookings
            </p>
          )}
        </div>

        <button onClick={onLogout} className="logout-button">
          Logout
        </button>
      </aside>

      {/* Main Dashboard */}
      <main className="dashboard-main">

        {/* Header */}
        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome, {user?.name || "User"}!</p>
          </div>

          <span className="user-role">
            {isAdmin ? "Administrator" : "User"}
          </span>
        </header>

        {/* Statistics */}
        <section className="dashboard-stats">
          <div className="stat-card">
            <h3>Total Rooms</h3>
            <p>{rooms.length}</p>
          </div>

          <div className="stat-card">
            <h3>Available Rooms</h3>
            <p>{availableRooms}</p>
          </div>

          <div className="stat-card">
            <h3>Unavailable Rooms</h3>
            <p>{unavailableRooms}</p>
          </div>
        </section>

        {/* User Actions */}
        {!isAdmin && (
          <div className="dashboard-actions">
            <button
              className="book-room-button"
              onClick={() => {
                setShowBookingForm(!showBookingForm);
                setShowMyBookings(false);
              }}
            >
              {showBookingForm ? "Close Booking" : "Book a Room"}
            </button>

            <button
              className="my-bookings-button"
              onClick={() => {
                setShowMyBookings(!showMyBookings);
                setShowBookingForm(false);
              }}
            >
              {showMyBookings ? "Hide My Bookings" : "My Bookings"}
            </button>
          </div>
        )}

        {/* Admin Actions */}
        {isAdmin && (
          <div className="dashboard-actions">
            <button
              className="add-room-button"
              onClick={() => {
                setShowAddRoom(!showAddRoom);
                setShowAllBookings(false);
                setEditingRoom(null);
              }}
            >
              + Add Room
            </button>

            <button
              className="my-bookings-button"
              onClick={() => {
                setShowAllBookings(!showAllBookings);
                setShowAddRoom(false);
                setEditingRoom(null);
              }}
            >
              {showAllBookings ? "Hide All Bookings" : "All Bookings"}
            </button>
          </div>
        )}

        {/* User Booking History */}
        {showMyBookings && !isAdmin && (
          <MyBookings user={user} />
        )}

        {/* Admin All Bookings */}
        {showAllBookings && isAdmin && (
          <AllBookings />
        )}

        {/* User Booking Form */}
        {showBookingForm && !isAdmin && (
          <BookRoom
            user={user}
            rooms={rooms}
            onBookingCreated={() => {
              setShowBookingForm(false);
              fetchRooms();
            }}
            onCancel={() => setShowBookingForm(false)}
          />
        )}

        {/* Room Section */}
        <section className="rooms-section">
          <div className="rooms-section-header">
            <div>
              <h2>Meeting Rooms</h2>
              <p>Browse the rooms available in RoomEase.</p>
            </div>
          </div>

          {/* Add Room Form */}
          {showAddRoom && isAdmin && (
            <AddRoom
              onRoomAdded={handleRoomAdded}
              onCancel={() => setShowAddRoom(false)}
            />
          )}

          {/* Edit Room Form */}
          {editingRoom && isAdmin && (
            <EditRoom
              room={editingRoom}
              onRoomUpdated={handleRoomUpdated}
              onCancel={() => setEditingRoom(null)}
            />
          )}

          {loading && <p>Loading rooms...</p>}

          {error && <p className="error-message">{error}</p>}

          {!loading && !error && rooms.length === 0 && (
            <p>No rooms have been added yet.</p>
          )}

          {!loading && rooms.length > 0 && (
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
                      {room.isAvailable ? "Available" : "Unavailable"}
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
                    <strong>Price per Hour:</strong> ₹{room.pricePerHour}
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
                        onClick={() => {
                          setShowAddRoom(false);
                          setEditingRoom(room);
                        }}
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
      </main>
    </div>
  );
}

export default Dashboard;
