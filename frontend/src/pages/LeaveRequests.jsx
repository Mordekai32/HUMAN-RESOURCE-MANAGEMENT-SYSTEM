import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const LeaveRequests = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState({ type: 'sick', startDate: '', endDate: '', reason: '' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    const res = await api.get('/leaves');
    setLeaves(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leaves', form);
      setShowForm(false);
      setForm({ type: 'sick', startDate: '', endDate: '', reason: '' });
      fetchLeaves();
    } catch (err) {
      alert(err.response?.data?.error);
    }
  };

  const handleStatusUpdate = async (id, status, comment = '') => {
    await api.put(`/leaves/${id}/status`, { status, comment });
    fetchLeaves();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Leave Requests</h1>
        {user.role !== 'admin' && user.role !== 'hr_manager' && (
          <button onClick={() => setShowForm(!showForm)} className="bg-blue-600 text-white px-4 py-2 rounded">Apply Leave</button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-4 shadow rounded mb-6">
          <h2 className="text-xl font-semibold mb-2">New Leave Request</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="p-2 border rounded">
              <option value="sick">Sick Leave</option>
              <option value="annual">Annual Leave</option>
              <option value="emergency">Emergency Leave</option>
              <option value="maternity">Maternity Leave</option>
            </select>
            <input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} className="p-2 border rounded" required />
            <input type="date" value={form.endDate} onChange={e => setForm({...form, endDate: e.target.value})} className="p-2 border rounded" required />
            <textarea placeholder="Reason" value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} className="p-2 border rounded col-span-2" rows="2"></textarea>
          </div>
          <button type="submit" className="mt-3 bg-green-600 text-white px-4 py-2 rounded">Submit</button>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2">Employee</th>
              <th className="p-2">Type</th>
              <th className="p-2">Start</th>
              <th className="p-2">End</th>
              <th className="p-2">Status</th>
              {(user.role === 'admin' || user.role === 'hr_manager') && <th className="p-2">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {leaves.map(leave => (
              <tr key={leave._id} className="border-b">
                <td className="p-2">{leave.employee?.fullName}</td>
                <td className="p-2">{leave.type}</td>
                <td className="p-2">{new Date(leave.startDate).toLocaleDateString()}</td>
                <td className="p-2">{new Date(leave.endDate).toLocaleDateString()}</td>
                <td className="p-2 capitalize">{leave.status}</td>
                {(user.role === 'admin' || user.role === 'hr_manager') && leave.status === 'pending' && (
                  <td className="p-2">
                    <button onClick={() => handleStatusUpdate(leave._id, 'approved')} className="bg-green-600 text-white px-2 py-1 rounded mr-1">Approve</button>
                    <button onClick={() => handleStatusUpdate(leave._id, 'rejected', 'Auto rejected')} className="bg-red-600 text-white px-2 py-1 rounded">Reject</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeaveRequests;