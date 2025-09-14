"use client";
import { usePathname } from 'next/navigation';
import { useUser } from './UserContext';
import LoginPage from '../login/page';

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const pathname = usePathname();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  // Allow / to handle its own login logic
  if (!user && pathname !== '/') {
    return <LoginPage />;
  }

  return <>{children}</>;
}