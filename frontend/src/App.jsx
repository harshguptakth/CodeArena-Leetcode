import { Routes, Route, Navigate } from "react-router";

import { useDispatch, useSelector } from "react-redux";

import { useEffect, useRef, useState } from "react";

import { CodeXml } from "lucide-react";

import { checkAuth } from "./authSlice";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Homepage from "./pages/Homepage";

import AdminPanel from "./components/AdminPanel";
import ProblemPage from "./pages/ProblemPage";
import Admin from "./pages/Admin";
import AdminVideo from "./components/AdminVideo";
import AdminDelete from "./components/AdminDelete";
import AdminUpload from "./components/AdminUpload";

function App() {
  const dispatch = useDispatch();

  const { isAuthenticated, user } = useSelector(
    (state) => state.auth
  );

  const [initialLoading, setInitialLoading] = useState(true);

  const authStarted = useRef(false);

  useEffect(() => {
    if (authStarted.current) return;

    authStarted.current = true;

    dispatch(checkAuth()).finally(() => {
      setInitialLoading(false);
    });
  }, [dispatch]);

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-[#090b14] flex flex-col items-center justify-center">
        <div className="relative">
          <div className="absolute inset-0 bg-violet-500 blur-2xl opacity-30 animate-pulse" />

          <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-400 to-purple-700 flex items-center justify-center shadow-2xl">
            <CodeXml
              size={43}
              strokeWidth={2.5}
              className="text-white"
            />
          </div>
        </div>

        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-white">
          Leet
          <span className="text-violet-400">Code</span>
        </h1>

        <p className="mt-3 text-sm text-slate-400">
          Preparing your workspace...
        </p>

        <div
          className="mt-7 flex gap-2"
          role="status"
          aria-label="Loading"
        >
          <span className="w-2.5 h-2.5 bg-violet-400 rounded-full animate-bounce" />

          <span
            className="w-2.5 h-2.5 bg-violet-400 rounded-full animate-bounce"
            style={{ animationDelay: "150ms" }}
          />

          <span
            className="w-2.5 h-2.5 bg-violet-400 rounded-full animate-bounce"
            style={{ animationDelay: "300ms" }}
          />
        </div>
      </div>
    );
  }

  const isAdmin =
    isAuthenticated && user?.role === "admin";

  return (
    <Routes>
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Homepage key={user?._id || user?.emailId} />
          ) : (
            <Navigate to="/signup" replace />
          )
        }
      />

      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/" replace />
          ) : (
            <Login />
          )
        }
      />

      <Route
        path="/signup"
        element={
          isAuthenticated ? (
            <Navigate to="/" replace />
          ) : (
            <Signup />
          )
        }
      />

      <Route
        path="/admin"
        element={
          isAdmin ? (
            <Admin />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/admin/create"
        element={
          isAdmin ? (
            <AdminPanel />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/admin/delete"
        element={
          isAdmin ? (
            <AdminDelete />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/admin/video"
        element={
          isAdmin ? (
            <AdminVideo />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/admin/upload/:problemId"
        element={
          isAdmin ? (
            <AdminUpload />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/problem/:problemId"
        element={<ProblemPage />}
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default App;