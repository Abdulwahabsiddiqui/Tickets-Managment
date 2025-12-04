// components/auth-layout.tsx
'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthLayoutProps {
  children: ReactNode;
  requiredRole?: string;
}

export default function AuthLayout({ children, requiredRole }: AuthLayoutProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    const userData = userStr ? JSON.parse(userStr) : null;
    
    setUser(userData);
    
    if (!userData) {
      router.push('/');
      return;
    }
    
    if (requiredRole && userData.role !== requiredRole) {
      router.push('/');
      return;
    }
    
    setLoading(false);
  }, [requiredRole, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

  return <>{children}</>;
}