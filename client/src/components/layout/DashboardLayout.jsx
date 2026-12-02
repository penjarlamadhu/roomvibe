
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Footer from "./Footer";

const DashboardLayout = ({ user, onLogout, children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} onLogout={onLogout} />

      <div className="flex min-h-[calc(100vh-64px)]">
        <Sidebar />

        <div className="flex-1 min-w-0 flex flex-col">
          <main className="flex-1 p-4 md:p-6">
            {children || <Outlet />}
          </main>

          <Footer />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
