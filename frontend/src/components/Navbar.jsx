import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const badge = {
    admin: 'bg-rose-100 text-rose-700',
    teacher: 'bg-amber-100 text-amber-800',
    student: 'bg-emerald-100 text-emerald-700',
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-indigo-600">
          🎓 Online Classroom
        </Link>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full uppercase ${badge[user.role]}`}>
                {user.role}
              </span>
              <span className="text-sm text-slate-700 hidden sm:inline">{user.name}</span>
              <button
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="text-sm bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-700 hover:text-indigo-600">
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg"
              >
                Đăng ký
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}