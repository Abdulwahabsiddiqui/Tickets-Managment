"use client";

import { useState, ChangeEvent } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface User {
  id: string;
  name: string;
  email: string;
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

export default function TrackTicket() {
  const [ticketId, setTicketId] = useState<string>("");
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleTrackTicket = async () => {
    if (!ticketId.trim()) {
      setError("Please enter a ticket ID");
      return;
    }

    setError(null);
    setLoading(true);
    setTicket(null);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tickets/${ticketId}`);

      if (!response.ok) {
        if (response.status === 404) {
          setError("Ticket not found");
        } else {
          const errorData = await response.json();
          setError(errorData.message || "Failed to fetch ticket details");
        }
        return;
      }

      const data = await response.json();
      setTicket(data);
    } catch (err) {
      console.error("Error fetching ticket:", err);
      setError("An error occurred while fetching ticket details");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user');
    }
    window.location.href = '/';
  };

  return (
    <>
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/User-Dashboard" className="text-xl font-bold text-blue-600">
                Ticket Management
              </Link>
            </div>
            <nav className="flex items-center space-x-6">
              <Link
                href="/track-ticket"
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Track Ticket
              </Link>
              <button
                onClick={handleLogout}
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Logout
              </button>
            </nav>
          </div>
        </div>
      </header>

      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">Track Your Ticket</h1>

          <Card className="mb-8 shadow-lg rounded-2xl">
            <CardContent className="p-6">
              <div className="flex gap-4">
                <Input
                  placeholder="Enter Ticket ID"
                  value={ticketId}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setTicketId(e.target.value)}
                  className="flex-1"
                  disabled={loading}
                />
                <Button
                  onClick={handleTrackTicket}
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? "Searching..." : "Track Ticket"}
                </Button>
              </div>

              {error && (
                <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg">
                  {error}
                </div>
              )}
            </CardContent>
          </Card>

          {ticket && (
            <Card className="shadow-lg rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">Ticket #{ticket.id.substring(0, 8)}</h2>
                  <span className={`px-4 py-1 rounded-full text-sm font-semibold capitalize ${
                    ticket.status === 'PENDING' ? 'bg-yellow-500' :
                    ticket.status === 'ASSIGNED_TO_MANAGER' ? 'bg-blue-500' :
                    ticket.status === 'ASSIGNED_TO_AGENT' ? 'bg-indigo-500' :
                    ticket.status === 'IN_PROGRESS' ? 'bg-orange-500' :
                    ticket.status === 'RESOLVED' ? 'bg-green-500' : 'bg-gray-500'
                  }`}>
                    {ticket.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Title</h3>
                    <p className="text-gray-900">{ticket.title}</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Created At</h3>
                    <p className="text-gray-900">{new Date(ticket.createdAt).toLocaleString()}</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Created By</h3>
                    <p className="text-gray-900">{ticket.createdBy?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Last Updated</h3>
                    <p className="text-gray-900">{new Date(ticket.updatedAt).toLocaleString()}</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Assigned Manager</h3>
                    <p className="text-gray-900">{ticket.assignedManager?.name || 'Not assigned'}</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Assigned Agent</h3>
                    <p className="text-gray-900">{ticket.assignedAgent?.name || 'Not assigned'}</p>
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">Description</h3>
                  <p className="text-gray-900 bg-gray-50 p-4 rounded-lg">{ticket.description}</p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-4">Comments ({ticket.comments.length})</h3>
                  {ticket.comments.length === 0 ? (
                    <p className="text-gray-600 italic">No comments yet</p>
                  ) : (
                    <div className="space-y-4">
                      {ticket.comments.map((comment) => (
                        <div key={comment.id} className="border-l-4 border-blue-500 pl-4 py-2 bg-gray-50 rounded-r">
                          <p className="text-gray-800">{comment.content}</p>
                          <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>By: {comment.author?.name || 'Unknown'}</span>
                            <span>{new Date(comment.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {!ticket && !loading && !error && (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">Enter a ticket ID to track its status and details</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}