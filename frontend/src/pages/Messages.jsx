import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Messages = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ to: '', subject: '', content: '' });
  const [showCompose, setShowCompose] = useState(false);

  useEffect(() => {
    fetchMessages();
    if (user.role !== 'employee') fetchUsers();
  }, []);

  const fetchMessages = async () => {
    const res = await api.get('/messages');
    setMessages(res.data);
  };

  const fetchUsers = async () => {
    const res = await api.get('/users');
    setUsers(res.data);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    await api.post('/messages', form);
    setShowCompose(false);
    setForm({ to: '', subject: '', content: '' });
    fetchMessages();
  };

  const markAsRead = async (id) => {
    await api.put(`/messages/${id}/read`);
    fetchMessages();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Messages</h1>
        <button onClick={() => setShowCompose(!showCompose)} className="bg-blue-600 text-white px-4 py-2 rounded">Compose</button>
      </div>

      {showCompose && (
        <form onSubmit={handleSend} className="bg-white p-4 shadow rounded mb-6">
          <h2 className="text-xl font-semibold mb-2">New Message</h2>
          <select value={form.to} onChange={e => setForm({...form, to: e.target.value})} className="w-full p-2 border rounded mb-2" required>
            <option value="">Select Recipient</option>
            {users.filter(u => u._id !== user._id).map(u => <option key={u._id} value={u._id}>{u.fullName} ({u.role})</option>)}
          </select>
          <input type="text" placeholder="Subject" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="w-full p-2 border rounded mb-2" required />
          <textarea placeholder="Content" value={form.content} onChange={e => setForm({...form, content: e.target.value})} className="w-full p-2 border rounded mb-2" rows="4" required></textarea>
          <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">Send</button>
        </form>
      )}

      <div className="space-y-2">
        {messages.map(msg => (
          <div key={msg._id} className={`bg-white p-3 shadow rounded ${!msg.read && msg.to?._id === user._id ? 'border-l-4 border-blue-500' : ''}`} onClick={() => markAsRead(msg._id)}>
            <div className="font-semibold">{msg.subject}</div>
            <div className="text-sm text-gray-600">From: {msg.from?.fullName} | To: {msg.to?.fullName}</div>
            <div className="mt-1">{msg.content}</div>
            <div className="text-xs text-gray-400 mt-1">{new Date(msg.sentAt).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Messages;