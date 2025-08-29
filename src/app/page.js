"use client";

import { useEffect, useState } from "react";

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");
  const [url, setUrl] = useState("");
  const [type, setType] = useState("all"); // all | single | multiple
  const [selectedUser, setSelectedUser] = useState(""); // for single
  const [selectedUsers, setSelectedUsers] = useState([]); // for multiple
  const [status, setStatus] = useState("");

  const API = process.env.NEXT_PUBLIC_BACKEND_URL;

  // ✅ Debug API URL
  useEffect(() => {
    console.log("🌍 Backend API:", API);
  }, [API]);

  // 🔹 Fetch all users from backend
  useEffect(() => {
    if (!API) {
      console.error("❌ API URL not defined. Check NEXT_PUBLIC_BACKEND_URL");
      return;
    }

    fetch(`${API}/api/user`)
      .then((res) => {
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      })
      .then((data) => {
        console.log("🔹 Users API Response:", data);
        if (data.success) {
          setUsers(data.users);
        } else {
          console.error("❌ Backend error:", data.error);
        }
      })
      .catch((err) => console.error("❌ Fetch error:", err.message));
  }, [API]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    let body = { type, message, url };

    if (type === "single") {
      body.userId = selectedUser; // 👈 backend expects this
    } else if (type === "multiple") {
      body.selectedIds = selectedUsers; // ✅ fixed bug
    }

    try {
      const res = await fetch(`${API}/api/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        throw new Error(`Server responded with ${res.status}`);
      }

      const data = await res.json();
      console.log("🔹 Send API Response:", data);

      if (data.success) {
        setStatus(`✅ Sent successfully to ${data.tokensSent} users`); // ✅ fixed key
      } else {
        setStatus("❌ Error: " + data.error);
      }
    } catch (err) {
      console.error("❌ Request failed:", err);
      setStatus("❌ Request failed: " + err.message);
    }
  };

  const handleUserSelect = (e) => {
    const value = e.target.value;
    if (selectedUsers.includes(value)) {
      setSelectedUsers(selectedUsers.filter((u) => u !== value));
    } else {
      setSelectedUsers([...selectedUsers, value]);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>🚀 Push Notification Admin (3001)</h1>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 400 }}
      >
        <textarea
          placeholder="Enter message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Redirect URL (optional)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />

        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">All Users</option>
          <option value="single">Single User</option>
          <option value="multiple">Multiple Users</option>
        </select>

        {type === "single" && (
          <select
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
            required
          >
            <option value="">-- Select User --</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name}
              </option>
            ))}
          </select>
        )}

        {type === "multiple" && (
          <div>
            <p>Select Users:</p>
            {users.map((u) => (
              <label key={u._id} style={{ display: "block" }}>
                <input
                  type="checkbox"
                  value={u._id} // 👈 send _id not name
                  checked={selectedUsers.includes(u._id)}
                  onChange={handleUserSelect}
                />
                {u.name}
              </label>
            ))}
          </div>
        )}

        <button type="submit">Send Notification</button>
      </form>

      {status && <p>{status}</p>}
    </div>
  );
}
