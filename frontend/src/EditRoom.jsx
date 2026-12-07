
import { useState } from "react";

const API_URL = "https://roomease-backend-wjea.onrender.com/api;

function EditRoom({ room, onRoomUpdated, onCancel }) {
  const [roomName, setRoomName] = useState(room.roomName);
  const [roomNumber, setRoomNumber] = useState(room.roomNumber);
  const [capacity, setCapacity] = useState(room.capacity);
  const [location, setLocation] = useState(room.location);
  const [facilities, setFacilities] = useState(
    room.facilities?.join(", ") || ""
  );
  const [pricePerHour, setPricePerHour] = useState(
    room.pricePerHour
  );
  const [isAvailable, setIsAvailable] = useState(
    room.isAvailable
  );

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/${room._id}`, {
        method: "PUT",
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
          isAvailable,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update room");
      }

      alert("Room updated successfully!");
      onRoomUpdated();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="add-room-container">
      <h2>Edit Room Details</h2>

      <form onSubmit={handleSubmit}>
        <label>Room Name</label>
        <input
          type="text"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          required
        />

        <label>Room Number</label>
        <input
          type="text"
          value={roomNumber}
          onChange={(e) => setRoomNumber(e.target.value)}
          required
        />

        <label>Capacity</label>
        <input
          type="number"
          min="1"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          required
        />

        <label>Location</label>
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
        />

        <label>Facilities</label>
        <input
          type="text"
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
          required
        />

        <label>Room Availability</label>
        <select
          value={String(isAvailable)}
          onChange={(e) =>
            setIsAvailable(e.target.value === "true")
          }
        >
          <option value="true">Available</option>
          <option value="false">Unavailable</option>
        </select>

        {message && (
          <p className="add-room-error">{message}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Updating..." : "Save Changes"}
        </button>

        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </form>
    </div>
  );
}

export default EditRoom;
