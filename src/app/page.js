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

  // 🔹 Fetch all users directly
  useEffect(() => {
    fetch("  http://192.168.1.3:3000/api/user") // 👈 direct URL
      .then((res) => {
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      })
      .then((data) => {
        if (data.success) {
          setUsers(data.users);
        } else {
          console.error("❌ Backend error:", data.error);
        }
      })
      .catch((err) => console.error("❌ Fetch error:", err.message));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    let body = { type, message, url };

    if (type === "single") {
      body.userId = selectedUser;
    } else if (type === "multiple") {
      body.selectedIds = selectedUsers;
    }

    try {
      const res = await fetch("http://192.168.1.3:3000/api/send", { // 👈 direct URL
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      console.log("🔹 Send API Response:", data);

      if (data.success) {
        setStatus(`✅ Sent successfully to ${data.tokensSent} users`);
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
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-6">
      <div className="bg-white shadow-xl rounded-2xl p-8 max-w-lg w-full">
        <h1 className="text-2xl font-bold text-indigo-600 mb-6 text-center">
          🚀 Push Notification Admin (3001)
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <textarea
            placeholder="Enter your message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-400 outline-none"
          />

          <input
            type="text"
            placeholder="Redirect URL (optional)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-400 outline-none"
          />

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-purple-400 outline-none"
          >
            <option value="all">All Users</option>
            <option value="single">Single User</option>
            <option value="multiple">Multiple Users</option>
          </select>

          {type === "single" && (
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              required
              className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-pink-400 outline-none"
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
            <div className="bg-gray-50 border border-gray-200 p-3 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">Select Users:</p>
              <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
                {users.map((u) => (
                  <label key={u._id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      value={u._id}
                      checked={selectedUsers.includes(u._id)}
                      onChange={handleUserSelect}
                      className="accent-pink-500"
                    />
                    <span>{u.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg transition"
          >
            Send Notification
          </button>
        </form>

        {status && (
          <p
            className={`mt-4 text-center font-medium ${
              status.startsWith("✅") ? "text-green-600" : "text-red-600"
            }`}
          >
            {status}
          </p>
        )}
      </div>
    </div>
  );
}
