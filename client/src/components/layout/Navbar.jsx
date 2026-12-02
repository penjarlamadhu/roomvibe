
import { LogOut, Menu } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const Navbar = ({ user, onLogout, demoMode = false }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await onLogout?.();
    navigate("/login");
  };

  return (
    <header className="h-16 bg-white border-b px-4 md:px-6 flex items-center justify-between sticky top-0 z-40">
      <Link to="/dashboard" className="text-2xl font-bold text-indigo-600">
        RoomVibe
      </Link>

      <div className="flex items-center gap-4">
        {user && (
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <span className="hidden sm:block text-sm font-medium text-gray-700">
              {user.name}
            </span>
          </div>
        )}

        {demoMode ? (
          <>
            <span className="hidden rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 sm:inline">
              Preview mode
            </span>
            <Link
              to="/"
              className="rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
            >
              Exit preview
            </Link>
          </>
        ) : (
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
          >
            <LogOut size={18} />
            <span className="hidden sm:block">Logout</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
