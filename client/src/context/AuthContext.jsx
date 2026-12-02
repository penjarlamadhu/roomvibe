
import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useState,
} from "react";
import { loginUser, registerUser } from "../services/authService";

const AuthContext = createContext(null);

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() =>
    localStorage.getItem("roomvibe_token")
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/users/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Session expired.");
        }

        const currentUser = result.user || result.data?.user || result.data;
        if (!currentUser || (!currentUser.id && !currentUser._id)) {
          throw new Error("Invalid profile response.");
        }

        setUser(currentUser);
      } catch (error) {
        localStorage.removeItem("roomvibe_token");
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, [token]);

  const saveSession = (result) => {
    const accessToken =
      result.accessToken ||
      result.token ||
      result.data?.accessToken ||
      result.data?.token;

    const loggedInUser =
      result.user || result.data?.user;

    if (!accessToken || !loggedInUser) {
      throw new Error("Invalid authentication response.");
    }

    localStorage.setItem("roomvibe_token", accessToken);

    setToken(accessToken);
    setUser(loggedInUser);
  };

  const login = async (credentials) => {
    const result = await loginUser(credentials);
    saveSession(result);
    return result;
  };

  const register = (userData) => registerUser(userData);

  const logout = () => {
    localStorage.removeItem("roomvibe_token");
    setToken(null);
    setUser(null);
  };

  const updateUser = useCallback((updatedUser) => {
    setUser((previous) => ({
      ...(previous || {}),
      ...updatedUser,
    }));
  }, []);

  const value = {
    user,
    token,
    isLoading,
    isAuthenticated: Boolean(user && token),
    login,
    register,
    completeAuthentication: saveSession,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
};
