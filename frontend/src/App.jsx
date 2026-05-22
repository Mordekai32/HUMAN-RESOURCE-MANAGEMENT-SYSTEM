import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import LoadingSpinner from './components/LoadingSpinner';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import EmployeeForm from './pages/EmployeeForm';
import Departments from './pages/Departments';
import Attendance from './pages/Attendance';
import LeaveRequests from './pages/LeaveRequests';
import Payroll from './pages/Payroll';
import Messages from './pages/Messages';
import Announcements from './pages/Announcements';
import Reports from './pages/Reports';
import Users from './pages/Users';
import Profile from './pages/Profile';

function App() {
  const { loading } = useAuth();
  if (loading) return <LoadingSpinner />;

  return (
    <>
      <Navbar />
      <div className="container mx-auto px-4 py-6">
        <Routes>
          {/* Public routes (no authentication required) */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
          
          {/* Protected routes (authentication required) */}
          <Route element={<PrivateRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/leaves" element={<LeaveRequests />} />
            <Route path="/payroll" element={<Payroll />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/announcements" element={<Announcements />} />
            
            {/* HR Manager & Admin only */}
            <Route element={<PrivateRoute allowedRoles={['admin', 'hr_manager']} />}>
              <Route path="/employees" element={<Employees />} />
              <Route path="/employees/new" element={<EmployeeForm />} />
              <Route path="/employees/:id/edit" element={<EmployeeForm />} />
              <Route path="/departments" element={<Departments />} />
              <Route path="/reports" element={<Reports />} />
            </Route>
            
            {/* Admin only */}
            <Route element={<PrivateRoute allowedRoles={['admin']} />}>
              <Route path="/users" element={<Users />} />
            </Route>
          </Route>
        </Routes>
      </div>
    </>
  );
}

export default App;