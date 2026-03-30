import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loader from './Loader';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export const ProtectedRoute = () => {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.16),_transparent_28%),linear-gradient(180deg,#f8fafc_0%,#eef4ff_100%)]">
      <Sidebar />
      <div className="min-h-screen lg:pl-72">
        <Navbar />
        <main className="px-5 py-6 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
