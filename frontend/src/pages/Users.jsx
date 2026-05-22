import { useState, useEffect } from 'react';
import api from '../api/axios';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateRole = async (id, role) => {
    await api.put(`/users/${id}/role`, { role });
    fetchUsers();
  };

  const deleteUser = async (id) => {
    if (window.confirm('Delete user? This will also delete employee record.')) {
      await api.delete(`/users/${id}`);
      fetchUsers();
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">User Management</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2">Name</th>
              <th className="p-2">Email</th>
              <th className="p-2">Role</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id} className="border-b">
                <td className="p-2">{user.fullName}</td>
                <td className="p-2">{user.email}</td>
                <td className="p-2">
                  <select value={user.role} onChange={e => updateRole(user._id, e.target.value)} className="p-1 border rounded">
                    <option value="admin">Admin</option>
                    <option value="hr_manager">HR Manager</option>
                    <option value="employee">Employee</option>
                  </select>
                </td>
                <td className="p-2">
                  <button onClick={() => deleteUser(user._id)} className="text-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Users;