import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ChildLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
      isActive ? 'bg-pink-100 text-pink-600' : 'text-gray-400 hover:bg-pink-50 hover:text-pink-500'
    }`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-pink-50 to-indigo-50 flex flex-col">
      <header className="bg-white/80 backdrop-blur-sm border-b border-pink-100 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🐷</span>
            <span className="font-bold text-pink-500">My Piggy Bank</span>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs text-gray-400 hover:text-red-500"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-lg mx-auto w-full p-4">
        <Outlet />
      </main>

      <nav className="bg-white/90 backdrop-blur-sm border-t border-pink-100 px-4 py-2 sticky bottom-0">
        <div className="max-w-lg mx-auto flex justify-around">
          <NavLink to="/child/my-money" className={linkClass}>
            <span className="text-lg">🐷</span>
            <span>My Money</span>
          </NavLink>
          <NavLink to="/child/move" className={linkClass}>
            <span className="text-lg">↔️</span>
            <span>Move</span>
          </NavLink>
          <NavLink to="/child/spend" className={linkClass}>
            <span className="text-lg">🛍️</span>
            <span>Spend</span>
          </NavLink>
          <NavLink to="/child/history" className={linkClass}>
            <span className="text-lg">📋</span>
            <span>History</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
