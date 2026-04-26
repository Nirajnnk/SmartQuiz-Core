import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AuthService from "./services/auth.service";

// Pages (to be implemented)
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/student/StudentDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import QuizScreen from "./pages/student/QuizScreen";
import Results from "./pages/student/Results";
import ChangePassword from "./pages/student/ChangePassword";
import Navbar from "./components/Navbar";

const App = () => {
  const [currentUser, setCurrentUser] = useState(undefined);

  useEffect(() => {
    const user = AuthService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  const ProtectedRoute = ({ children, role }) => {
    if (!currentUser) return <Navigate to="/login" />;
    if (role && !currentUser.roles?.includes(role)) return <Navigate to="/" />;
    return children;
  };

  return (
    <Router>
      <div className="min-h-screen bg-slate-50">
        <Navbar user={currentUser} logout={() => {
          AuthService.logout();
          setCurrentUser(undefined);
          window.location.reload();
        }} />
        
        
        <div className="container mx-auto px-4 pt-32 pb-12">
          <Routes>
            <Route path="/login" element={<Login onLogin={(user) => {
              setCurrentUser(user);
            }} />} />
            <Route path="/register" element={<Register />} />
            
            <Route
              path="/student/"
              element={
                <ProtectedRoute role="ROLE_STUDENT">
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/quiz/:id"
              element={
                <ProtectedRoute role="ROLE_STUDENT">
                  <QuizScreen />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/results"
              element={
                <ProtectedRoute role="ROLE_STUDENT">
                  <Results />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/student/password"
              element={
                <ProtectedRoute role="ROLE_STUDENT">
                  <ChangePassword />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute role="ROLE_ADMIN">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="/" element={<Navigate to={currentUser ? (currentUser.roles?.includes("ROLE_ADMIN") ? "/admin" : "/student") : "/login"} />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
};

export default App;
