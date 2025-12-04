"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { User } from "lucide-react";

// Import UserDashboard WITHOUT SSR
const UserDashboard = dynamic(() => import("./User-Dashboard/page"), {
  ssr: false,
});

export default function Home() {
  const router = useRouter();

  const handleLogin = () => {
    router.push("/login");
  };

  return (
    <div className="relative min-h-screen bg-zinc-50 dark:bg-black font-sans flex items-center justify-center">

      {/* Login Button */}
      <button
        onClick={handleLogin}
        className="
          absolute top-6 right-6
          flex items-center gap-2
          px-5 py-2.5
          bg-blue-600 text-white 
          rounded-full shadow-md 
          hover:bg-blue-700
          transition-all duration-200
        "
      >
        <User size={18} />
        Login
      </button>

      {/* Main Content */}
      <div className="w-full max-w-5xl p-4">
        <UserDashboard />
      </div>
    </div>
  );
}
