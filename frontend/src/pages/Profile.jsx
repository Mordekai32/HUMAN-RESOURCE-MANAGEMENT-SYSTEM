import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    try {
      const res = await api.get('/employees/me');  // ✅ New endpoint
      setProfile(res.data);
    } catch (err) {
      console.error(err);
      setMessage('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/reset-password', passwordForm);
      setMessage('Password updated successfully');
      setPasswordForm({ oldPassword: '', newPassword: '' });
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Error updating password');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64 text-[#64748B]">Loading profile...</div>;
  if (!profile) return <div className="text-center text-[#64748B] mt-10">No profile data found.</div>;

  return (
    <div className="max-w-2xl mx-auto bg-[#F8FAFC] min-h-screen py-6">
      <h1 className="text-2xl font-bold mb-4 text-[#0F172A]">My Profile</h1>
      <div className="bg-white shadow rounded p-6 mb-6 border border-[#F1F5F9]">
        <div className="grid grid-cols-2 gap-4">
          <div><span className="font-semibold text-[#0F172A]">Full Name:</span> <span className="text-[#0F172A]">{profile.fullName}</span></div>
          <div><span className="font-semibold text-[#0F172A]">Email:</span> <span className="text-[#0F172A]">{profile.email}</span></div>
          <div><span className="font-semibold text-[#0F172A]">Phone:</span> <span className="text-[#64748B]">{profile.phone || 'N/A'}</span></div>
          <div><span className="font-semibold text-[#0F172A]">Gender:</span> <span className="text-[#64748B]">{profile.gender || 'N/A'}</span></div>
          <div><span className="font-semibold text-[#0F172A]">Department:</span> <span className="text-[#64748B]">{profile.department?.name || 'N/A'}</span></div>
          <div><span className="font-semibold text-[#0F172A]">Position:</span> <span className="text-[#64748B]">{profile.position || 'N/A'}</span></div>
          <div><span className="font-semibold text-[#0F172A]">Salary:</span> <span className="text-[#64748B]">${profile.salary?.toLocaleString() || 'N/A'}</span></div>
          <div><span className="font-semibold text-[#0F172A]">Date Hired:</span> <span className="text-[#64748B]">{profile.dateHired ? new Date(profile.dateHired).toLocaleDateString() : 'N/A'}</span></div>
        </div>
      </div>

      <div className="bg-white shadow rounded p-6 border border-[#F1F5F9]">
        <h2 className="text-xl font-semibold mb-4 text-[#0F172A]">Change Password</h2>
        {message && (
          <div className={`mb-4 p-2 rounded ${message.includes('successfully') ? 'bg-[#F0FDF4] text-[#22C55E]' : 'bg-[#FEF2F2] text-[#EF4444]'}`}>
            {message}
          </div>
        )}
        <form onSubmit={handlePasswordChange}>
          <input 
            type="password" 
            placeholder="Old Password" 
            value={passwordForm.oldPassword} 
            onChange={e => setPasswordForm({...passwordForm, oldPassword: e.target.value})} 
            className="w-full p-2 border border-[#E2E8F0] rounded mb-2 focus:outline-none focus:ring-2 focus:ring-[#2563EB] text-[#0F172A]" 
            required 
          />
          <input 
            type="password" 
            placeholder="New Password" 
            value={passwordForm.newPassword} 
            onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})} 
            className="w-full p-2 border border-[#E2E8F0] rounded mb-4 focus:outline-none focus:ring-2 focus:ring-[#2563EB] text-[#0F172A]" 
            required 
          />
          <button type="submit" className="bg-[#2563EB] text-white px-4 py-2 rounded hover:bg-[#1D4ED8] transition">Update Password</button>
        </form>
      </div>
    </div>
  );
};

export default Profile;