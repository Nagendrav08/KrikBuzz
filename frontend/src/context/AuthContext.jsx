
import {
  createContext,
  useState,
} from "react";

import { authService } from "../services/authService";
export const AuthContext = createContext(null);

function getStoredUser() {
  try {
    return JSON.parse(
      localStorage.getItem("krikbuzz_user")
    );
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  const [token, setToken] = useState(
    () => localStorage.getItem("krikbuzz_token")
  );

  function saveSession(data) {
    localStorage.setItem(
      "krikbuzz_token",
      data.token
    );

    localStorage.setItem(
      "krikbuzz_user",
      JSON.stringify(data.user)
    );

    setToken(data.token);
    setUser(data.user);

    return data.user;
  }

  async function login(credentials) {
    const data = await authService.login(credentials);
    return saveSession(data);
  }

  async function signup(details) {
    const data = await authService.signup(details);
    return saveSession(data);
  }

  function logout() {
    localStorage.removeItem("krikbuzz_token");
    localStorage.removeItem("krikbuzz_user");

    setToken(null);
    setUser(null);
  }

  const value = {
    user,
    token,
    login,
    signup,
    logout,
    isAuthenticated: Boolean(token && user),
    isAdmin: Boolean(token && user?.role === "admin"),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
