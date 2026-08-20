import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navigation from './components/Navigation';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Home from './pages/Home';

// NGO Pages
import NGODashboard from './pages/NGO/Dashboard';
import NGONeeds from './pages/NGO/Needs';
import NGONeedDetail from './pages/NGO/NeedDetail';
import NGOCreateNeed from './pages/NGO/CreateNeed';
import NGOAssignments from './pages/NGO/Assignments';
import NGOAnalytics from './pages/NGO/Analytics';

// Volunteer Pages
import VolunteerNeeds from './pages/Volunteer/Needs';
import VolunteerNeedDetail from './pages/Volunteer/NeedDetail';
import VolunteerTasks from './pages/Volunteer/Tasks';
import VolunteerTaskDetail from './pages/Volunteer/TaskDetail';
import VolunteerProfile from './pages/Volunteer/Profile';

import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Navigation />
        <main className="app-container">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Home />} />

            {/* NGO Routes */}
            <Route
              path="/ngo/dashboard"
              element={
                <ProtectedRoute requiredRole="ngo">
                  <NGODashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ngo/needs"
              element={
                <ProtectedRoute requiredRole="ngo">
                  <NGONeeds />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ngo/needs/:id"
              element={
                <ProtectedRoute requiredRole="ngo">
                  <NGONeedDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ngo/needs/create"
              element={
                <ProtectedRoute requiredRole="ngo">
                  <NGOCreateNeed />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ngo/assignments"
              element={
                <ProtectedRoute requiredRole="ngo">
                  <NGOAssignments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ngo/analytics"
              element={
                <ProtectedRoute requiredRole="ngo">
                  <NGOAnalytics />
                </ProtectedRoute>
              }
            />

            {/* Volunteer Routes */}
            <Route
              path="/volunteer/needs"
              element={
                <ProtectedRoute requiredRole="volunteer">
                  <VolunteerNeeds />
                </ProtectedRoute>
              }
            />
            <Route
              path="/volunteer/needs/:id"
              element={
                <ProtectedRoute requiredRole="volunteer">
                  <VolunteerNeedDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/volunteer/tasks"
              element={
                <ProtectedRoute requiredRole="volunteer">
                  <VolunteerTasks />
                </ProtectedRoute>
              }
            />
            <Route
              path="/volunteer/tasks/:id"
              element={
                <ProtectedRoute requiredRole="volunteer">
                  <VolunteerTaskDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/volunteer/profile"
              element={
                <ProtectedRoute requiredRole="volunteer">
                  <VolunteerProfile />
                </ProtectedRoute>
              }
            />

            {/* 404 Route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </AuthProvider>
    </Router>
  );
}

export default App;
