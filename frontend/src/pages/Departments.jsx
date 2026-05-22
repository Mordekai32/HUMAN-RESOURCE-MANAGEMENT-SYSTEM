import { useState, useEffect } from 'react';
import api from '../api/axios';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    const res = await api.get('/departments');
    setDepartments(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/departments/${editingId}`, form);
    } else {
      await api.post('/departments', form);
    }
    setForm({ name: '', description: '' });
    setEditingId(null);
    fetchDepartments();
  };

  const handleEdit = (dept) => {
    setForm({ name: dept.name, description: dept.description });
    setEditingId(dept._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete department?')) {
      await api.delete(`/departments/${id}`);
      fetchDepartments();
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Departments</h1>
      <form onSubmit={handleSubmit} className="mb-6 flex gap-2">
        <input name="name" placeholder="Department Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="p-2 border rounded flex-1" required />
        <input name="description" placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="p-2 border rounded flex-1" />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">{editingId ? 'Update' : 'Add'}</button>
        {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ name: '', description: '' }); }} className="bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>}
      </form>
      <div className="grid gap-2">
        {departments.map(dept => (
          <div key={dept._id} className="bg-white p-4 shadow rounded flex justify-between items-center">
            <div><span className="font-bold">{dept.name}</span> - {dept.description}</div>
            <div>
              <button onClick={() => handleEdit(dept)} className="text-blue-600 mr-2">Edit</button>
              <button onClick={() => handleDelete(dept._id)} className="text-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Departments;