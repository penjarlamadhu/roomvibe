
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Search,
  Home,
  MessageCircle,
  User,
  Heart,
  Bell,
  Users,
} from "lucide-react";

const Sidebar = () => {
  const links = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Find Rooms",
      path: "/rooms",
      icon: Home,
    },
    {
      name: "Find Roommates",
      path: "/roommates",
      icon: Search,
    },
    {
      name: "Connections",
      path: "/connections",
      icon: Users,
    },
    {
      name: "Messages",
      path: "/chat",
      icon: MessageCircle,
    },
    {
      name: "Saved",
      path: "/saved",
      icon: Heart,
    },
    {
      name: "Notifications",
      path: "/notifications",
      icon: Bell,
    },
    {
      name: "My Profile",
      path: "/settings/profile",
      icon: User,
    },
  ];

  return (
    <aside className="hidden md:flex w-64 bg-white border-r flex-col shrink-0">
      <div className="p-5 border-b">
        <h2 className="text-lg font-bold text-gray-800">
          Workspace
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          Browse rooms and manage your account
        </p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {links.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-gray-600 hover:bg-gray-50 hover:text-indigo-600"
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t text-xs text-gray-400">
        RoomVibe © {new Date().getFullYear()}
      </div>
    </aside>
  );
};

export default Sidebar;
