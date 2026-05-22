// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  
  // Shared states
  const [announcements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  
  // Admin & HR Manager stats
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [pendingLeaves, setPendingLeaves] = useState(0);
  const [departments, setDepartments] = useState([]);
  
  // Employee specific
  const [attendanceToday, setAttendanceToday] = useState(null);
  const [myPendingLeaves, setMyPendingLeaves] = useState(0);
  const [lastPayroll, setLastPayroll] = useState(null);
  
  // Admin only
  const [totalUsers, setTotalUsers] = useState(0);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [annRes, notifRes] = await Promise.all([
        api.get('/announcements'),
        api.get('/notifications')
      ]);
      setAnnouncements(annRes.data.slice(0, 3));
      setNotifications(notifRes.data.filter(n => !n.read).slice(0, 5));

      if (user.role === 'admin' || user.role === 'hr_manager') {
        const [empRes, leaveRes, deptRes] = await Promise.all([
          api.get('/employees'),
          api.get('/leaves'),
          api.get('/departments')
        ]);
        setTotalEmployees(empRes.data.length);
        setPendingLeaves(leaveRes.data.filter(l => l.status === 'pending').length);
        setDepartments(deptRes.data);
        
        if (user.role === 'admin') {
          const usersRes = await api.get('/users');
          setTotalUsers(usersRes.data.length);
          setRecentActivity([
            { action: 'User login', time: new Date(), user: user.fullName },
            { action: 'System started', time: new Date(), user: 'System' }
          ]);
        }
      } 
      else if (user.role === 'employee') {
        const [attRes, leaveRes, payrollRes] = await Promise.all([
          api.get('/attendance/my'),
          api.get('/leaves'),
          api.get('/payroll')
        ]);
        if (attRes.data.length > 0) setAttendanceToday(attRes.data[0]);
        setMyPendingLeaves(leaveRes.data.filter(l => l.status === 'pending').length);
        if (payrollRes.data.length > 0) setLastPayroll(payrollRes.data[0]);
      }
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64 text-[#2563EB]">Loading dashboard...</div>;

  if (user.role === 'admin') {
    return <AdminDashboard 
      announcements={announcements}
      notifications={notifications}
      totalEmployees={totalEmployees}
      totalUsers={totalUsers}
      pendingLeaves={pendingLeaves}
      departments={departments}
      recentActivity={recentActivity}
    />;
  } 
  else if (user.role === 'hr_manager') {
    return <HRManagerDashboard 
      announcements={announcements}
      notifications={notifications}
      totalEmployees={totalEmployees}
      pendingLeaves={pendingLeaves}
      departments={departments}
    />;
  } 
  else {
    return <EmployeeDashboard 
      announcements={announcements}
      notifications={notifications}
      attendanceToday={attendanceToday}
      myPendingLeaves={myPendingLeaves}
      lastPayroll={lastPayroll}
    />;
  }
};

// ------------------- ADMIN DASHBOARD -------------------
const AdminDashboard = ({ announcements, notifications, totalEmployees, totalUsers, pendingLeaves, departments, recentActivity }) => {
  return (
    <div className="bg-[#F8FAFC] min-h-screen">
      <div className="container mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold mb-6 text-[#0F172A]">Administrator Dashboard</h1>
        
        {/* Stats Cards - 12 column layout */}
        <div className="grid grid-cols-12 gap-4 mb-8">
          <div className="col-span-12 md:col-span-3 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <div className="text-[#64748B] text-sm">Total Employees</div>
            <div className="text-3xl font-bold text-[#0F172A]">{totalEmployees}</div>
          </div>
          <div className="col-span-12 md:col-span-3 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <div className="text-[#64748B] text-sm">Total Users</div>
            <div className="text-3xl font-bold text-[#0F172A]">{totalUsers}</div>
          </div>
          <div className="col-span-12 md:col-span-3 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <div className="text-[#64748B] text-sm">Pending Leaves</div>
            <div className="text-3xl font-bold text-[#0F172A]">{pendingLeaves}</div>
          </div>
          <div className="col-span-12 md:col-span-3 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <div className="text-[#64748B] text-sm">Departments</div>
            <div className="text-3xl font-bold text-[#0F172A]">{departments.length}</div>
          </div>
        </div>

        {/* Main content - 12 column grid */}
        <div className="grid grid-cols-12 gap-6">
          {/* Announcements */}
          <div className="col-span-12 md:col-span-6 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <h2 className="text-xl font-semibold mb-3 text-[#0F172A]">Latest Announcements</h2>
            {announcements.length === 0 ? (
              <p className="text-[#64748B]">No announcements</p>
            ) : (
              announcements.map(a => (
                <div key={a._id} className="border-b border-[#E2E8F0] py-2">
                  <div className="font-medium text-[#0F172A]">{a.title}</div>
                  <div className="text-sm text-[#64748B]">{a.content}</div>
                  <div className="text-xs text-[#64748B] mt-1">{new Date(a.createdAt).toLocaleDateString()}</div>
                </div>
              ))
            )}
            <Link to="/announcements" className="text-[#2563EB] text-sm mt-2 inline-block hover:text-[#1E40AF]">View all →</Link>
          </div>

          {/* Recent Activity */}
          <div className="col-span-12 md:col-span-6 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <h2 className="text-xl font-semibold mb-3 text-[#0F172A]">Recent Activity</h2>
            {recentActivity.map((act, idx) => (
              <div key={idx} className="border-b border-[#E2E8F0] py-2 text-sm">
                <div className="text-[#0F172A]">{act.action}</div>
                <div className="text-xs text-[#64748B]">by {act.user} • {act.time.toLocaleTimeString()}</div>
              </div>
            ))}
            <button className="text-[#2563EB] text-sm mt-2 hover:text-[#1E40AF]">View full log →</button>
          </div>

          {/* Quick Actions */}
          <div className="col-span-12 md:col-span-6 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <h2 className="text-xl font-semibold mb-3 text-[#0F172A]">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2">
              <Link to="/employees/new" className="bg-[#EFF6FF] text-[#2563EB] p-2 rounded-sm text-center hover:bg-[#DBEAFE]">Add Employee</Link>
              <Link to="/users" className="bg-[#F0FDF4] text-[#22C55E] p-2 rounded-sm text-center hover:bg-[#DCFCE7]">Manage Users</Link>
              <Link to="/departments" className="bg-[#FEFCE8] text-[#F59E0B] p-2 rounded-sm text-center hover:bg-[#FEF08A]">Manage Departments</Link>
              <Link to="/reports" className="bg-[#F3E8FF] text-[#9333EA] p-2 rounded-sm text-center hover:bg-[#E9D5FF]">Generate Reports</Link>
            </div>
          </div>

          {/* Notifications */}
          <div className="col-span-12 md:col-span-6 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <h2 className="text-xl font-semibold mb-3 text-[#0F172A]">Unread Notifications</h2>
            {notifications.length === 0 ? (
              <p className="text-[#64748B]">All caught up!</p>
            ) : (
              notifications.map(n => (
                <div key={n._id} className="border-b border-[#E2E8F0] py-2">
                  <div className="text-sm text-[#0F172A]">{n.message}</div>
                  <div className="text-xs text-[#64748B]">{new Date(n.createdAt).toLocaleString()}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ------------------- HR MANAGER DASHBOARD -------------------
const HRManagerDashboard = ({ announcements, notifications, totalEmployees, pendingLeaves, departments }) => {
  return (
    <div className="bg-[#F8FAFC] min-h-screen">
      <div className="container mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold mb-6 text-[#0F172A]">HR Manager Dashboard</h1>
        
        <div className="grid grid-cols-12 gap-4 mb-8">
          <div className="col-span-12 md:col-span-4 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <div className="text-[#64748B] text-sm">Total Employees</div>
            <div className="text-3xl font-bold text-[#0F172A]">{totalEmployees}</div>
          </div>
          <div className="col-span-12 md:col-span-4 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <div className="text-[#64748B] text-sm">Pending Leave Requests</div>
            <div className="text-3xl font-bold text-[#0F172A]">{pendingLeaves}</div>
          </div>
          <div className="col-span-12 md:col-span-4 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <div className="text-[#64748B] text-sm">Departments</div>
            <div className="text-3xl font-bold text-[#0F172A]">{departments.length}</div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-6 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <h2 className="text-xl font-semibold mb-3 text-[#0F172A]">Pending Leave Approvals</h2>
            {pendingLeaves === 0 ? (
              <p className="text-[#64748B]">No pending leave requests.</p>
            ) : (
              <Link to="/leaves" className="text-[#2563EB] block text-center p-2 bg-[#EFF6FF] rounded-sm hover:bg-[#DBEAFE]">
                View {pendingLeaves} pending request(s)
              </Link>
            )}
          </div>

          <div className="col-span-12 md:col-span-6 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <h2 className="text-xl font-semibold mb-3 text-[#0F172A]">Recent Announcements</h2>
            {announcements.length === 0 ? (
              <p className="text-[#64748B]">No announcements</p>
            ) : (
              announcements.map(a => (
                <div key={a._id} className="border-b border-[#E2E8F0] py-2">
                  <div className="font-medium text-[#0F172A]">{a.title}</div>
                  <div className="text-sm text-[#64748B]">{a.content}</div>
                </div>
              ))
            )}
            <Link to="/announcements" className="text-[#2563EB] text-sm mt-2 inline-block hover:text-[#1E40AF]">View all →</Link>
          </div>

          <div className="col-span-12 md:col-span-6 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <h2 className="text-xl font-semibold mb-3 text-[#0F172A]">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2">
              <Link to="/employees/new" className="bg-[#EFF6FF] text-[#2563EB] p-2 rounded-sm text-center hover:bg-[#DBEAFE]">Add Employee</Link>
              <Link to="/payroll" className="bg-[#F0FDF4] text-[#22C55E] p-2 rounded-sm text-center hover:bg-[#DCFCE7]">Generate Payroll</Link>
              <Link to="/departments" className="bg-[#FEFCE8] text-[#F59E0B] p-2 rounded-sm text-center hover:bg-[#FEF08A]">Manage Depts</Link>
              <Link to="/reports" className="bg-[#F3E8FF] text-[#9333EA] p-2 rounded-sm text-center hover:bg-[#E9D5FF]">Reports</Link>
            </div>
          </div>

          <div className="col-span-12 md:col-span-6 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <h2 className="text-xl font-semibold mb-3 text-[#0F172A]">Notifications</h2>
            {notifications.length === 0 ? (
              <p className="text-[#64748B]">No new notifications</p>
            ) : (
              notifications.map(n => (
                <div key={n._id} className="border-b border-[#E2E8F0] py-1 text-sm text-[#0F172A]">{n.message}</div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ------------------- EMPLOYEE DASHBOARD -------------------
const EmployeeDashboard = ({ announcements, notifications, attendanceToday, myPendingLeaves, lastPayroll }) => {
  return (
    <div className="bg-[#F8FAFC] min-h-screen">
      <div className="container mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold mb-6 text-[#0F172A]">Employee Dashboard</h1>

        <div className="grid grid-cols-12 gap-4 mb-8">
          <div className="col-span-12 md:col-span-4 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <div className="text-[#64748B] text-sm">Today's Attendance</div>
            <div className="text-xl font-bold text-[#0F172A]">
              {attendanceToday?.checkIn ? `Checked in at ${new Date(attendanceToday.checkIn).toLocaleTimeString()}` : 'Not checked in'}
            </div>
          </div>
          <div className="col-span-12 md:col-span-4 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <div className="text-[#64748B] text-sm">Pending Leave Requests</div>
            <div className="text-3xl font-bold text-[#0F172A]">{myPendingLeaves}</div>
          </div>
          <div className="col-span-12 md:col-span-4 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <div className="text-[#64748B] text-sm">Last Payslip</div>
            <div className="text-md font-semibold text-[#0F172A]">
              {lastPayroll ? `$${lastPayroll.netSalary?.toLocaleString()} (${lastPayroll.month}/${lastPayroll.year})` : 'No payroll yet'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-6 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <h2 className="text-xl font-semibold mb-3 text-[#0F172A]">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2">
              <Link to="/attendance" className="bg-[#EFF6FF] text-[#2563EB] p-2 rounded-sm text-center hover:bg-[#DBEAFE]">Mark Attendance</Link>
              <Link to="/leaves" className="bg-[#F0FDF4] text-[#22C55E] p-2 rounded-sm text-center hover:bg-[#DCFCE7]">Apply Leave</Link>
              <Link to="/payroll" className="bg-[#FEFCE8] text-[#F59E0B] p-2 rounded-sm text-center hover:bg-[#FEF08A]">View Payroll</Link>
              <Link to="/profile" className="bg-[#F3E8FF] text-[#9333EA] p-2 rounded-sm text-center hover:bg-[#E9D5FF]">My Profile</Link>
            </div>
          </div>

          <div className="col-span-12 md:col-span-6 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <h2 className="text-xl font-semibold mb-3 text-[#0F172A]">Announcements</h2>
            {announcements.length === 0 ? (
              <p className="text-[#64748B]">No new announcements</p>
            ) : (
              announcements.map(a => (
                <div key={a._id} className="border-b border-[#E2E8F0] py-2">
                  <div className="font-medium text-[#0F172A]">{a.title}</div>
                  <div className="text-sm text-[#64748B]">{a.content}</div>
                </div>
              ))
            )}
            <Link to="/announcements" className="text-[#2563EB] text-sm mt-2 inline-block hover:text-[#1E40AF]">View all →</Link>
          </div>

          <div className="col-span-12 md:col-span-6 bg-white border border-[#E2E8F0] rounded-sm p-4">
            <h2 className="text-xl font-semibold mb-3 text-[#0F172A]">Recent Notifications</h2>
            {notifications.length === 0 ? (
              <p className="text-[#64748B]">No notifications</p>
            ) : (
              notifications.map(n => (
                <div key={n._id} className="border-b border-[#E2E8F0] py-2 text-sm">
                  <div className="text-[#0F172A]">{n.message}</div>
                  <div className="text-xs text-[#64748B]">{new Date(n.createdAt).toLocaleString()}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;