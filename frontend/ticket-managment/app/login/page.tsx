"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authApi } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await authApi.login(email, password);

      if (response.error) {
        setMessage(response.error);
        return;
      }

      if (response.data) {
        // Store user data in localStorage (in a real app, use a more secure method)
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(response.data.user));
        }

        const role = response.data.user.role; // No need to convert since enum values are uppercase

        // 🔥 Redirect based on user role
        if (role === "ADMIN") router.push("/Admin-Dashboard");
        else if (role === "MANAGER") router.push("/Manager-Dashboard");
        else if (role === "AGENT") router.push("/Agent-Dashboard");
        else router.push("/User-Dashboard");
      } else {
        setMessage("Login failed. Please try again.");
      }
    } catch (error) {
      console.error("Login error:", error);
      setMessage("Server error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <Card className="w-full max-w-md shadow-xl">
        <CardContent className="p-8 space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold">Login to Ticket Management</h2>
            <p className="text-gray-600 mt-2">Enter your credentials to continue</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div>
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </Button>

            {message && (
              <p className="text-center text-red-600 font-medium">
                {message}
              </p>
            )}
          </form>

          <div className="text-center text-sm text-gray-600 mt-4">
            <p>Demo credentials:</p>
            <p>Email: admin@example.com | Password: admin123</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
