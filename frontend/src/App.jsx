
import { useState } from "react";
import "./App.css";
import Dashboard from "./Dashboard";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const API_URL = `${API_BASE_URL}/auth`;

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const endpoint = isRegister ? "register" : "login";

      const requestBody = isRegister
        ? { name, email, password }
        : { email, password };

      const response = await fetch(`${API_URL}/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      // Safely read the response
      const responseText = await response.text();

      let data = {};

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(
          `Server returned an invalid response (HTTP ${response.status}). Check the backend.`
        );
      }

      if (!response.ok) {
        throw new Error(
          data.message || `Request failed with status ${response.status}`
        );
      }

      if (isRegister) {
        setIsRegister(false);
        setName("");
        setEmail("");
        setPassword("");

        setMessage("Registration successful! Please login.");
        setMessageType("success");
      } else {
        if (!data.token || !data.user) {
          throw new Error("Login response is missing user or token.");
        }

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        setUser(data.user);
      }
    } catch (error) {
      setMessage(error.message || "Unable to connect to the server.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }

  function switchForm() {
    setIsRegister(!isRegister);
    setName("");
    setEmail("");
    setPassword("");
    setMessage("");
  }

  if (user) {
    return <Dashboard user={user} onLogout={handleLogout} />;
  }

  return (
    <div className="app-container">
      <div className="login-card">
        <div className="brand">
          <div className="brand-icon">R</div>
          <h2>RoomEase</h2>
        </div>

        <div className="welcome-text">
          <h1>{isRegister ? "Create Account" : "Welcome Back!"}</h1>
          <p>
            {isRegister
              ? "Register to start booking your rooms."
              : "Login to manage your room bookings."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="input-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="input-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          {message && (
            <div className={`form-message ${messageType}`}>
              {message}
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Login"}
          </button>
        </form>

        <div className="switch-text">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}

          <button type="button" onClick={switchForm}>
            {isRegister ? "Login" : "Register"}
          </button>
        </div>

        <p className="footer-text">
          © 2026 RoomEase. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default App;
