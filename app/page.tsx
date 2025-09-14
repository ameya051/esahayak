"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from './components/UserContext';

export default function Home() {
  const router = useRouter();
  const { user, login, loading } = useUser();

  useEffect(() => {
    if (!loading && user) {
      router.push('/buyers');
    }
  }, [user, loading, router]);

  const handleDemoLogin = () => {
    const demoUser = { id: 1, email: 'demo@example.com', name: 'Demo User' };
    login(demoUser);
    router.push('/buyers');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (user) {
    return null; // Will redirect
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">Welcome to Esahayak</h1>
        <p className="text-gray-600 text-center mb-4">Sign in to access the application</p>
        <button
          onClick={handleDemoLogin}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          Demo Login
        </button>
        <p className="text-sm text-gray-500 text-center mt-4">
          This is a demo login for testing purposes.
        </p>
      </div>
    </div>
  );
}
