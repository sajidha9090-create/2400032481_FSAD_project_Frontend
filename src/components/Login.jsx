```jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authAPI } from "../api";
import "./Login.css";

const Login = ({ onLogin }) => {
  const [role, setRole] = useState("citizen");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // ✅ FIX 1: Send username instead of email
      const response = await authAPI.login({
        username: email,
        password: password,
      });

      // ✅ DEBUG (you can remove later)
      console.log("LOGIN RESPONSE:", response.data);

      // ✅ FIX 2: Handle different backend response formats safely
      const token = response.data.accessToken || response.data.token;
      const id = response.data.id;
      const name = response.data.username || response.data.name;
      const userEmail = response.data.email;

      // Role can be "ROLE_ADMIN" or "ADMIN" or array
      const userRole =
        response.data.roles?.[0] || response.data.role || role;

      // ✅ Store in localStorage
      localStorage.setItem("token", token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          id,
          name,
          email: userEmail,
          role: userRole,
        })
      );

      localStorage.setItem("userEmail", userEmail || email);
      localStorage.setItem("userName", name || "");
      localStorage.setItem("userId", id);

      // ✅ Safe call
      if (onLogin) {
        onLogin(userRole);
      }

      // ✅ FIX 3: Handle ROLE_ prefix properly
      const normalizedRole = userRole?.toUpperCase();

      if (normalizedRole?.includes("ADMIN")) {
        navigate("/admin-dashboard");
      } else {
        navigate("/citizen-dashboard");
      }
    } catch (err) {
      console.error("Login error:", err);

      // ✅ Proper error handling (no infinite loading)
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false); // ✅ always stop loading
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-title">Smart City</h2>

        {error && (
          <div
            className="error-message"
            style={{
              color: "red",
              marginBottom: "1rem",
              padding: "0.5rem",
              backgroundColor: "#fee",
              borderRadius: "4px",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              disabled={loading}
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              disabled={loading}
            />
          </label>

          <label>
            Role
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              disabled={loading}
            >
              <option value="citizen">Citizen</option>
              <option value="admin">Admin</option>
            </select>
          </label>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/signup" className="link-btn">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
```