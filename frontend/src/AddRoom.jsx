
import { useState } from "react";

const API_URL = "https://roomease-backend-wjea.onrender.com/api/rooms";

function AddRoom({ onRoomAdded, onCancel }) {
  const [roomName, setRoomName] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [capacity, setCapacity] = useState("");
  const [location, setLocation] = useState("");
  const [facilities, setFacilities] = useState("");
  const [pricePerHour, setPricePerHour] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          roomName,
          roomNumber,
          capacity: Number(capacity),
          location,
          facilities: facilities
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
          pricePerHour: Number(pricePerHour),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add room");
      }

      alert("Room added successfully!");

      onRoomAdded();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="add-room-container">
      <h2>Add New Room</h2>

      <form onSubmit={handleSubmit}>
        <label>Room Name</label>
        <input
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          placeholder="Example: Conference Room"
          required
        />

        <label>Room Number</label>
        <input
          value={roomNumber}
          onChange={(e) => setRoomNumber(e.target.value)}
          placeholder="Example: CR101"
          required
        />

        <label>Capacity</label>
        <input
          type="number"
          min="1"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          placeholder="Number of people"
          required
        />

        <label>Location</label>
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Example: First Floor"
          required
        />

        <label>Facilities</label>
        <input
          value={facilities}
          onChange={(e) => setFacilities(e.target.value)}
          placeholder="WiFi, AC, Projector"
        />

        <label>Price Per Hour (₹)</label>
        <input
          type="number"
          min="0"
          value={pricePerHour}
          onChange={(e) => setPricePerHour(e.target.value)}
          placeholder="Example: 500"
        />

        {message && (
          <p style={{ color: "red" }}>{message}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Adding Room..." : "Add Room"}
        </button>

        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </form>
    </div>
  );
}

export default AddRoom;
