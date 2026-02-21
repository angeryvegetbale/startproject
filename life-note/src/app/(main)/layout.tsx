"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Sidebar } from '@/components/Sidebar';
import { MobileNav } from '@/components/MobileNav';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
        router.push('/login');
    }
  }, [router]);

  return (
    <div className="flex min-h-screen bg-[#F5F5F7]">
      <Sidebar />
      <main className="flex-1 pb-24 md:pb-0 overflow-y-auto h-screen scrollbar-hide">
        <div className="p-4 md:p-10 max-w-[1600px] mx-auto min-h-full">
          {children}
        </div>
      </main>
      <MobileNav />
    </div>
  );
}
