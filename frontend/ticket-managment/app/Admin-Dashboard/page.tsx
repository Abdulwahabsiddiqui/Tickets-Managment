"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation"; // ✅ for client-side navigation

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface Ticket {
  id: number;
  title: string;
  description: string;
  status: string;
  assignedTo?: User;
  manager?: User;
}

export default function AdminDashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const [assignTicketId, setAssignTicketId] = useState("");
  const [managerId, setManagerId] = useState("");
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
  });

  const API = process.env.NEXT_PUBLIC_API_URL;
  const router = useRouter(); // ✅ Initialize router

  // ------------------------------
  // Fetch Tickets
  // ------------------------------
  const fetchTickets = async () => {
    try {
      setLoadingTickets(true);
      const res = await fetch(`${API}/tickets/all`);
      const data = await res.json();
      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Ticket fetch error:", err);
    } finally {
      setLoadingTickets(false);
    }
  };

  // ------------------------------
  // Fetch Users
  // ------------------------------
  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const res = await fetch(`${API}/users/all`);
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Users fetch error:", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  // ------------------------------
  // Assign Manager to Ticket
  // ------------------------------
  const assignManager = async () => {
    if (!assignTicketId || !managerId) return alert("Select both fields");

    try {
      const res = await fetch(`${API}/tickets/assign-manager/${assignTicketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ managerId }),
      });

      if (res.ok) {
        alert("Manager assigned!");
        fetchTickets();
      } else {
        alert("Failed to assign manager");
      }
    } catch (err) {
      console.error("Assign manager error:", err);
    }
  };

  // ------------------------------
  // Create Manager or Agent
  // ------------------------------
  const createUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password || !newUser.role)
      return alert("All fields required");

    try {
      const res = await fetch(`${API}/users/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });

      if (res.ok) {
        alert("User created!");
        setNewUser({ name: "", email: "", password: "", role: "" });
        fetchUsers();
      } else {
        alert("Failed to create user");
      }
    } catch (err) {
      console.error("Create user error:", err);
    }
  };

  // ------------------------------
  // Redirect to Track Ticket Page
  // ------------------------------
  const goToTrackTicket = () => {
    router.push("/track-ticket");
  };

  // ------------------------------
  // Load Everything
  // ------------------------------
  useEffect(() => {
    fetchTickets();
    fetchUsers();
  }, []);

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      {/* ➤ Track Ticket Button */}
      <div className="mb-6">
        <Button
          onClick={goToTrackTicket}
          className="bg-blue-600 text-white hover:bg-blue-700 transition px-6 py-3 rounded-lg shadow-md"
        >
          Track Tickets
        </Button>
      </div>

      {/* ➤ Create User */}
      <Card className="p-6 mb-8 shadow-lg">
        <h2 className="text-xl font-semibold mb-4">Create User (Manager / Agent)</h2>
        <input
          className="border p-2 w-full mb-2"
          placeholder="Name"
          value={newUser.name}
          onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
        />
        <input
          className="border p-2 w-full mb-2"
          placeholder="Email"
          value={newUser.email}
          onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
        />
        <input
          className="border p-2 w-full mb-2"
          placeholder="Password"
          type="password"
          value={newUser.password}
          onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
        />
        <select
          className="border p-2 w-full mb-4"
          value={newUser.role}
          onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
        >
          <option value="">Select Role</option>
          <option value="MANAGER">Manager</option>
          <option value="AGENT">Agent</option>
        </select>
        <Button className="w-full" onClick={createUser}>
          Create User
        </Button>
      </Card>

      {/* ➤ Assign Manager */}
      <Card className="p-6 mb-8 shadow-lg">
        <h2 className="text-xl font-semibold mb-4">Assign Manager to Ticket</h2>
        <select
          className="border p-2 w-full mb-3"
          onChange={(e) => setAssignTicketId(e.target.value)}
        >
          <option value="">Select Ticket</option>
          {tickets.map((t) => (
            <option key={t.id} value={t.id}>
              #{t.id} - {t.title}
            </option>
          ))}
        </select>
        <select
          className="border p-2 w-full mb-3"
          onChange={(e) => setManagerId(e.target.value)}
        >
          <option value="">Select Manager</option>
          {users
            .filter((u) => u.role === "MANAGER")
            .map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
        </select>
        <Button className="w-full" onClick={assignManager}>
          Assign
        </Button>
      </Card>

      {/* ➤ Ticket List */}
      <h2 className="text-2xl font-semibold mb-4">All Tickets</h2>
      {loadingTickets ? (
        <p>Loading tickets...</p>
      ) : tickets.length === 0 ? (
        <p>No tickets found</p>
      ) : (
        tickets.map((ticket) => (
          <Card key={ticket.id} className="mb-4 p-5 shadow">
            <h3 className="text-lg font-semibold">{ticket.title}</h3>
            <p>{ticket.description}</p>
            <p className="mt-2 text-sm"><strong>Status:</strong> {ticket.status}</p>
            <p className="text-sm"><strong>Manager:</strong> {ticket.manager?.name || "Not Assigned"}</p>
            <p className="text-sm"><strong>Agent:</strong> {ticket.assignedTo?.name || "Not Assigned"}</p>
          </Card>
        ))
      )}

      {/* ➤ Users List */}
      <h2 className="text-2xl font-semibold mt-10 mb-4">All Users</h2>
      {loadingUsers ? (
        <p>Loading users...</p>
      ) : users.length === 0 ? (
        <p>No users found</p>
      ) : (
        <Card className="shadow-md rounded-2xl">
          <CardContent className="overflow-x-auto p-6">
            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-2">ID</th>
                  <th className="border p-2">Name</th>
                  <th className="border p-2">Email</th>
                  <th className="border p-2">Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="border p-2">{u.id}</td>
                    <td className="border p-2">{u.name}</td>
                    <td className="border p-2">{u.email}</td>
                    <td className="border p-2 capitalize">{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
