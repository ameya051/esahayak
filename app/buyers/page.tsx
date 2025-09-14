"use client";
import { useRouter } from 'next/navigation';
import { useUser } from '../components/UserContext';

export default function BuyersPage() {
  const router = useRouter();
  const { user, logout } = useUser();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (!user) {
    return null; // AuthWrapper should handle this
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">Esahayak - Buyers</h1>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user.name}!</span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Buyer Leads</h2>
            <button
              onClick={() => router.push('/buyers/new')}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Create New Lead
            </button>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <p className="text-gray-600">Buyer list will be displayed here. For now, you can create a new lead.</p>
            <p className="mt-4">
              <a href="/buyers/new" className="text-blue-600 hover:underline">Go to Create Lead</a>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}