import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-gray-800 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/dashboard" className="text-xl font-bold">SmartTech HRMS</Link>
        
        <div className="hidden md:flex space-x-4 items-center">
          <Link to="/dashboard" className="hover:text-gray-300">Dashboard</Link>
          
          {(user.role === 'admin' || user.role === 'hr_manager') && (
            <>
              <Link to="/employees" className="hover:text-gray-300">Employees</Link>
              <Link to="/departments" className="hover:text-gray-300">Departments</Link>
              <Link to="/reports" className="hover:text-gray-300">Reports</Link>
            </>
          )}
          
          <Link to="/attendance" className="hover:text-gray-300">Attendance</Link>
          <Link to="/leaves" className="hover:text-gray-300">Leave</Link>
          <Link to="/payroll" className="hover:text-gray-300">Payroll</Link>
          <Link to="/messages" className="hover:text-gray-300">Messages</Link>
          <Link to="/announcements" className="hover:text-gray-300">Announcements</Link>
          
          {user.role === 'admin' && (
            <Link to="/users" className="hover:text-gray-300">Users</Link>
          )}
          
          <Link to="/profile" className="hover:text-gray-300">Profile</Link>
          
          <NotificationBell />
          
          <button onClick={handleLogout} className="bg-red-600 px-3 py-1 rounded hover:bg-red-700">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;