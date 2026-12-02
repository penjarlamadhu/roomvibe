
import { Navigate, Outlet, useLocation } from "react-router-dom";

import Loader from "./Loader";

const ProtectedRoute = ({
  children,
  user,
  isLoading = false,
  requireVerified = false,
}) => {
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader text="Checking authentication..." />
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  const verification = user.verification || {};
  if (requireVerified && !verification.emailVerified) {
    return (
      <Navigate
        to="/verify-email"
        replace
        state={{
          email: user.email,
          userId: user.id || user._id,
        }}
      />
    );
  }

  return children || <Outlet />;
};

export default ProtectedRoute;
