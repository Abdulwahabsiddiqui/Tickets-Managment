"use client";

import { useState, ChangeEvent } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ticketsApi } from "@/lib/api";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function UserDashboard() {
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  // Get user from localStorage (simulating authentication)
  const getUserFromStorage = (): User | null => {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    }
    return null;
  };

  const user = getUserFromStorage();

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl">Please log in to access the dashboard.</p>
      </div>
    );
  }

  // Allow users with USER, ADMIN, MANAGER, or AGENT roles to create tickets
  const validRoles = ['USER', 'ADMIN', 'MANAGER', 'AGENT'];
  if (!validRoles.includes(user.role)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl">Access denied. User access required.</p>
      </div>
    );
  }

  const handleCreateTicket = async () => {
    if (!title.trim() || !description.trim()) {
      setMessage("Please fill in all fields");
      return;
    }

    const user = getUserFromStorage();
    if (!user) {
      setMessage("User not authenticated. Please log in.");
      return;
    }

    const response = await ticketsApi.create(title, description, user.id);

    if (response.error) {
      setMessage(response.error);
    } else if (response.data) {
      setMessage(`Ticket created successfully! ID: ${response.data.id}`);
      setTitle("");
      setDescription("");
    } else {
      setMessage("Failed to create ticket. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">User Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="rounded-2xl shadow-xl">
            <CardContent className="space-y-6 p-6">
              <h2 className="text-xl font-bold text-center text-gray-800">Create a Ticket</h2>

              <div className="space-y-4">
                <Input
                  placeholder="Ticket Title"
                  value={title}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
                  className="border-gray-300"
                />

                <Textarea
                  placeholder="Ticket Description"
                  value={description}
                  onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
                  className="border-gray-300"
                  rows={5}
                />

                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={handleCreateTicket}
                  disabled={!title.trim() || !description.trim()}
                >
                  Submit Ticket
                </Button>

                {message && (
                  <p
                    className={`text-center font-medium ${
                      message.includes("success") || message.includes("created") ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-xl">
            <CardContent className="space-y-6 p-6">
              <h2 className="text-xl font-bold text-center text-gray-800">Track a Ticket</h2>
              <p className="text-center text-gray-600">
                Enter a ticket ID to view its status and details
              </p>
              <div className="pt-4">
                <Link href="/track-ticket">
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    Go to Tracking Page
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
