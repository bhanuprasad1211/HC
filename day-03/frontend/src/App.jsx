import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [token, setToken] = useState(
    localStorage.getItem("access_token") || ""
  );

  const [currentUser, setCurrentUser] = useState(
    localStorage.getItem("username") || ""
  );

  const [orders, setOrders] = useState([]);
  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // LOGIN
  async function handleLogin(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Login failed.");
      }

      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("username", username);

      setToken(data.access_token);
      setCurrentUser(username);
      setPassword("");
      setMessage("Login successful!");

    } catch (err) {
      setError(err.message || "Cannot connect to the server.");
    }
  }

  // LOAD ORDERS
  async function fetchOrders() {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not load orders.");
      }

      setOrders(data.orders);

    } catch (err) {
      setError(err.message || "Cannot connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  // CREATE ORDER
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          item,
          amount: Number(amount),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail?.[0]?.msg || data.detail || "Could not create order.");
      }

      setItem("");
      setAmount("");
      setMessage("Order created successfully!");

      await fetchOrders();

    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  }

  // LOGOUT
  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("username");

    setToken("");
    setCurrentUser("");
    setOrders([]);
    setError("");
    setMessage("");
  }

  // LOAD ORDERS AFTER LOGIN
  useEffect(() => {
    if (token) {
      fetchOrders();
    }
  }, [token]);

  // LOGIN SCREEN
  if (!token) {
    return (
      <div className="container">
        <h1>Order Management</h1>

        <form onSubmit={handleLogin}>
          <h2>Login</h2>

          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button type="submit">Login</button>
        </form>

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        <p>Test accounts:</p>
        <p>Alice: alice / alice123</p>
        <p>Bob: bob / bob123</p>
      </div>
    );
  }

  // MAIN APPLICATION
  return (
    <div className="container">
      <h1>Order Management</h1>

      <div className="user-bar">
        <p>Logged in as: <strong>{currentUser}</strong></p>
        <button onClick={handleLogout}>Logout</button>
      </div>

      <form onSubmit={handleSubmit}>
        <h2>Create an Order</h2>

        <input
          type="text"
          placeholder="Item name"
          value={item}
          onChange={(event) => setItem(event.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          min="0.01"
          step="any"
          required
        />

        <button type="submit">Add Order</button>
      </form>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <h2>Your Orders</h2>

      {loading ? (
        <p>Loading orders...</p>
      ) : error ? (
        <button onClick={fetchOrders}>Retry</button>
      ) : orders.length === 0 ? (
        <p>No orders yet. Create your first order!</p>
      ) : (
        <ul>
          {orders.map((order) => (
            <li key={order.id}>
              <strong>{order.item}</strong>
              <span>₹{order.amount}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;