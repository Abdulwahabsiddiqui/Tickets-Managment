"use client";

import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState, useEffect, ChangeEvent } from "react";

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
}

export default function ManagerDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [agents, setAgents] = useState<User[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);

  const API = process.env.NEXT_PUBLIC_API_URL;

  // Load logged-in user from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("user");
      setUser(stored ? JSON.parse(stored) : null);
    }
  }, []);

  const managerUserId = user?.id || "";

  // Fetch tickets assigned to this manager
  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API}/tickets/assigned-to-manager/${managerUserId}`);
      const data = await res.json();
      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch all agents
  const fetchAgents = async () => {
    try {
      const res = await fetch(`${API}/users/all`);
      const data: User[] = await res.json();
      setAgents(data.filter(u => u.role === "AGENT"));
    } catch (err) {
      console.error(err);
      setAgents([]);
    }
  };

  // Load tickets and agents when manager is set
  useEffect(() => {
    if (managerUserId) {
      fetchTickets();
      fetchAgents();
    }
  }, [managerUserId]);

  // Assign agent to a ticket
  const assignAgent = async () => {
    if (!selectedTicket || !selectedAgentId) return;

    try {
      const res = await fetch(`${API}/tickets/${selectedTicket.id}/assign-agent`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId: selectedAgentId }),
      });

      if (res.ok) {
        setSelectedAgentId("");
        fetchTickets();
      } else {
        console.error(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add comment to a ticket
  const addComment = async () => {
    if (!selectedTicket || !comment.trim() || !user) return;

    try {
      const res = await fetch(`${API}/tickets/${selectedTicket.id}/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          content: comment,
        }),
      });

      if (res.ok) {
        setComment("");
        fetchTickets();
      } else {
        console.error(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Early returns
  if (!user)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading user...</p>
      </div>
    );

  if (user.role !== "MANAGER" && user.role !== "ADMIN")
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Access denied. Manager access required.</p>
      </div>
    );

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading tickets...</p>
      </div>
    );

  return (
    <div className="p-10 min-h-screen bg-gray-100 grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Ticket list */}
      <div>
        <h1 className="text-2xl font-bold mb-4">Tickets Assigned to You</h1>
        {tickets.length === 0 && <p>No tickets assigned.</p>}
        {tickets.map(ticket => (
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

      {/* Ticket details */}
      <div className="md:col-span-2">
        {selectedTicket && (
          <Card className="p-6 space-y-4 shadow-lg rounded-xl bg-white">
            <h2 className="text-2xl font-bold">{selectedTicket.title}</h2>
            <p>{selectedTicket.description}</p>

            {/* Assign Agent */}
            <div className="flex gap-2 items-center mt-4">
              <select
                value={selectedAgentId}
                onChange={e => setSelectedAgentId(e.target.value)}
                className="border p-2 rounded w-full"
              >
                <option value="">Select Agent</option>
                {agents.map(agent => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name}
                  </option>
                ))}
              </select>
              <Button onClick={assignAgent} disabled={!selectedAgentId}>
                Assign Agent
              </Button>
            </div>

            {/* Add Comment */}
            <Textarea
              placeholder="Add a comment"
              value={comment}
              onChange={e => setComment(e.target.value)}
              className="min-h-[100px] mt-4"
            />
            <Button onClick={addComment} disabled={!comment.trim()}>
              Add Comment
            </Button>

            {/* Comments */}
            <div className="mt-4">
              <h3 className="font-semibold mb-2">Comments:</h3>
              {selectedTicket.comments.length === 0 ? (
                <p>No comments yet.</p>
              ) : (
                selectedTicket.comments.map(c => (
                  <div
                    key={c.id}
                    className="border-l-4 border-blue-500 pl-4 py-2 mb-2 bg-gray-50 rounded-r"
                  >
                    <p>{c.content}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      By: {c.author?.name || c.author?.id} |{" "}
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
