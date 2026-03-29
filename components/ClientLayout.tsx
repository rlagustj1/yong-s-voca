'use client';

import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import LoginForm from '@/components/LoginForm';
import TabBar from '@/components/TabBar';
import AdminDashboard from '@/components/AdminDashboard';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

function AppContent({ children }: { children: React.ReactNode }) {
  const { user, role, loading } = useAuth();
  const pathname = usePathname();

  // Service Worker 해제 & 캐시 정리 (이전 SW 잔류 방지)
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister();
        }
      });
    }
    if ('caches' in window) {
      caches.keys().then((names) => {
        for (const name of names) {
          caches.delete(name);
        }
      });
    }
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="text-sm text-gray-400 font-medium">로딩 중...</p>
        </div>
      </div>
    );
  }

  // Not logged in → show login
  if (!user) {
    return <LoginForm />;
  }

  // Admin on admin page
  if (role === 'admin' && pathname === '/admin') {
    return (
      <>
        <main className="flex-1 max-w-lg mx-auto w-full pb-20">
          <AdminDashboard />
        </main>
        <TabBar />
      </>
    );
  }

  // Normal content
  return (
    <>
      <main className="flex-1 max-w-lg mx-auto w-full pb-20">
        {children}
      </main>
      <TabBar />
    </>
  );
}

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AppContent>{children}</AppContent>
    </AuthProvider>
  );
}
