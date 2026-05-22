import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Announcements = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [form, setForm] = useState({ title: '', content: '', expiresAt: '' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    const res = await api.get('/announcements');
    setAnnouncements(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/announcements', form);
    setShowForm(false);
    setForm({ title: '', content: '', expiresAt: '' });
    fetchAnnouncements();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Announcements</h1>
        {(user.role === 'admin' || user.role === 'hr_manager') && (
          <button onClick={() => setShowForm(!showForm)} className="bg-blue-600 text-white px-4 py-2 rounded">New Announcement</button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-4 shadow rounded mb-6">
          <input type="text" placeholder="Title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full p-2 border rounded mb-2" required />
          <textarea placeholder="Content" value={form.content} onChange={e => setForm({...form, content: e.target.value})} className="w-full p-2 border rounded mb-2" rows="3" required></textarea>
          <input type="datetime-local" value={form.expiresAt} onChange={e => setForm({...form, expiresAt: e.target.value})} className="w-full p-2 border rounded mb-2" />
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">Post</button>
        </form>
      )}

      <div className="space-y-4">
        {announcements.map(a => (
          <div key={a._id} className="bg-white p-4 shadow rounded">
            <h3 className="text-xl font-semibold">{a.title}</h3>
            <p className="text-gray-700 mt-1">{a.content}</p>
            <div className="text-xs text-gray-400 mt-2">Posted by {a.createdBy?.fullName} on {new Date(a.createdAt).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Announcements;