import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "./components/layout/MainLayout";
import ProtectedRoute from "./components/common/ProtectedRoute";

import LoginPage from "./pages/Login/LoginPage";
import SignupPage from "./pages/Signup/SignupPage";
import MatchPage from "./pages/Match/MatchPage";
import AdminPage from "./pages/Admin/AdminPage";

import { useParams } from "react-router-dom";

function MatchRoute() {
  const { matchId } = useParams();

  return <MatchPage key={matchId} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route path="/signup" element={<SignupPage />} />

      <Route element={<MainLayout />}>
        <Route index element={<Navigate to="/match/demo" replace />} />

        <Route path="/match/:matchId" element={<MatchRoute />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
