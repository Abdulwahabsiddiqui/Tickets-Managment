"use client";

import { useEffect, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface User {
  id: string;
  name: string;
  role: string;
}

interface Comment {
  id: string;
  content: string;
  author: User;
  createdAt: string;
}

interface Ticket {
  id: string;
  title: string;
  description: string;
  status: string;
  assignedManager?: User | null;
  assignedAgent?: User | null;
  createdBy: User;
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

export default function AgentDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [status, setStatus] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);

  const API = process.env.NEXT_PUBLIC_API_URL;

  // Load user from localStorage on client
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("user");
      setUser(stored ? JSON.parse(stored) : null);
    }
  }, []);

  const agentId = user?.id || "";

  // Fetch tickets assigned to this agent
  const fetchTickets = async () => {
    if (!agentId) return;

    try {
      setLoading(true);
      const res = await fetch(`${API}/tickets/assigned-to-agent/${agentId}`);
      if (res.ok) {
        const data = await res.json();
        setTickets(Array.isArray(data) ? data : []);
      } else {
        setTickets([]);
      }
    } catch (err) {
      console.error(err);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [agentId]);

  // Update ticket status or add comment
  const updateTicket = async () => {
    if (!selectedTicket || !user) return;

    try {
      // Update status
      if (status) {
        await fetch(`${API}/tickets/${selectedTicket.id}/update`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
      }

      // Add comment
      if (comment.trim()) {
        await fetch(`${API}/tickets/${selectedTicket.id}/comment`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user.id, content: comment }),
        });
      }

      setStatus("");
      setComment("");
      fetchTickets();
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl">Loading user...</p>
      </div>
    );
  }

  if (user.role !== "AGENT" && user.role !== "ADMIN") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl">Access denied. Agent access required.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl">Loading tickets...</p>
      </div>
    );
  }

  return (
    <div className="p-10 min-h-screen bg-gray-100 grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Ticket list */}
      <div>
        <h1 className="text-2xl font-bold mb-4">Tickets Assigned to You</h1>
        {tickets.length === 0 && <p>No tickets assigned.</p>}
        {tickets.map((ticket) => (
          <Card
            key={ticket.id}
            className={`mb-3 cursor-pointer hover:shadow-lg transition ${
              selectedTicket?.id === ticket.id ? "ring-2 ring-blue-500" : ""
            }`}
            onClick={() => setSelectedTicket(ticket)}
          >
            <CardContent>
              <h2 className="font-semibold">{ticket.title}</h2>
              <p>Status: {ticket.status}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Ticket detail */}
      <div className="md:col-span-2">
        {selectedTicket && (
          <Card className="p-6 space-y-4 shadow-lg rounded-xl bg-white">
            <h2 className="text-2xl font-bold">{selectedTicket.title}</h2>
            <p>{selectedTicket.description}</p>

            {/* Update Status */}
            <div>
              <label className="block text-sm font-medium mb-2">Update Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="border p-2 rounded w-full"
              >
                <option value="">Select Status</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            {/* Add Comment */}
            <div>
              <label className="block text-sm font-medium mb-2">Add Comment</label>
              <Textarea
                placeholder="Add comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="min-h-[100px]"
              />
            </div>

            <Button
              onClick={updateTicket}
              disabled={!status && !comment.trim()}
            >
              Update Ticket
            </Button>

            {/* Comments */}
            <div className="mt-6">
              <h3 className="font-semibold mb-2">Comments:</h3>
              {selectedTicket.comments.length === 0 ? (
                <p>No comments yet.</p>
              ) : (
                selectedTicket.comments.map((c) => (
                  <div
                    key={c.id}
                    className="border-l-4 border-blue-500 pl-4 py-2 mb-2 bg-gray-50 rounded-r"
                  >
                    <p>{c.content}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      By: {c.author?.name || "Anonymous"} |{" "}
                      {new Date(c.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
