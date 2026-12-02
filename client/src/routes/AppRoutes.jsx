import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "../components/common/ProtectedRoute";
import DashboardLayout from "../components/layout/DashboardLayout";

// Public pages
import Home from "../pages/public/Home";
import Login from "../pages/public/Login";
import Register from "../pages/public/Register";
import ForgotPassword from "../pages/public/ForgotPassword";
import VerifyEmail from "../pages/public/VerifyEmail";

// Onboarding pages
import BasicInfo from "../pages/onboarding/BasicInfo";
import AboutMe from "../pages/onboarding/AboutMe";
import Lifestyle from "../pages/onboarding/Lifestyle";
import Preferences from "../pages/onboarding/Preferences";
import CompleteProfile from "../pages/onboarding/CompleteProfile";

// Dashboard pages
import Dashboard from "../pages/dashboard/Dashboard";
import Connections from "../pages/connections/Connections";
import Messages from "../pages/messages/Messages";
import Notifications from "../pages/notifications/Notifications";

// Room pages
import FindRoom from "../pages/rooms/FindRoom";
import CreateListing from "../pages/rooms/CreateListing";
import RoomDetails from "../pages/rooms/RoomDetails";

// Roommate pages
import FindRoommate from "../pages/roommates/FindRoommate";
import RoommateDetails from "../pages/roommates/RoommateDetails";

// Saved pages
import SavedProfiles from "../pages/saved/SavedProfiles";

// Settings pages
import AccountSettings from "../pages/settings/AccountSettings";
import MyProfile from "../pages/settings/MyProfile";
import PrivacySettings from "../pages/settings/PrivacySettings";
import { useAuth } from "../hooks/useAuth";

function PrivateLayout({ children }) {
  const { user, isLoading, logout } = useAuth();
  const layout = (
    <DashboardLayout user={user} onLogout={logout}>
      {children}
    </DashboardLayout>
  );

  return (
    <ProtectedRoute user={user} isLoading={isLoading}>
      {layout}
    </ProtectedRoute>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      {/* Onboarding routes */}
      <Route
        path="/onboarding/basic-info"
        element={
          <PrivateLayout>
            <BasicInfo />
          </PrivateLayout>
        }
      />

      <Route
        path="/onboarding/about-me"
        element={
          <PrivateLayout>
            <AboutMe />
          </PrivateLayout>
        }
      />

      <Route
        path="/onboarding/lifestyle"
        element={
          <PrivateLayout>
            <Lifestyle />
          </PrivateLayout>
        }
      />

      <Route
        path="/onboarding/preferences"
        element={
          <PrivateLayout>
            <Preferences />
          </PrivateLayout>
        }
      />

      <Route
        path="/onboarding/complete-profile"
        element={
          <PrivateLayout>
            <CompleteProfile />
          </PrivateLayout>
        }
      />

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          <PrivateLayout>
            <Dashboard />
          </PrivateLayout>
        }
      />

      {/* Room routes */}
      <Route
        path="/rooms"
        element={
          <PrivateLayout>
            <FindRoom />
          </PrivateLayout>
        }
      />

      <Route
        path="/rooms/create"
        element={
          <PrivateLayout>
            <CreateListing />
          </PrivateLayout>
        }
      />

      <Route
        path="/rooms/:id"
        element={
          <PrivateLayout>
            <RoomDetails />
          </PrivateLayout>
        }
      />

      {/* Roommate routes */}
      <Route
        path="/roommates"
        element={
          <PrivateLayout>
            <FindRoommate />
          </PrivateLayout>
        }
      />

      <Route
        path="/roommates/:id"
        element={
          <PrivateLayout>
            <RoommateDetails />
          </PrivateLayout>
        }
      />

      {/* Connection routes */}
      <Route
        path="/connections"
        element={
          <PrivateLayout>
            <Connections />
          </PrivateLayout>
        }
      />

      {/* Chat routes */}
      <Route
        path="/chat"
        element={
          <PrivateLayout>
            <Messages />
          </PrivateLayout>
        }
      />

      {/* Notification routes */}
      <Route
        path="/notifications"
        element={
          <PrivateLayout>
            <Notifications />
          </PrivateLayout>
        }
      />

      {/* Saved profiles */}
      <Route
        path="/saved"
        element={
          <PrivateLayout>
            <SavedProfiles />
          </PrivateLayout>
        }
      />

      {/* Settings routes */}
      <Route
        path="/settings/account"
        element={
          <PrivateLayout>
            <AccountSettings />
          </PrivateLayout>
        }
      />

      <Route
        path="/settings/profile"
        element={
          <PrivateLayout>
            <MyProfile />
          </PrivateLayout>
        }
      />

      <Route
        path="/settings/privacy"
        element={
          <PrivateLayout>
            <PrivacySettings />
          </PrivateLayout>
        }
      />

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}