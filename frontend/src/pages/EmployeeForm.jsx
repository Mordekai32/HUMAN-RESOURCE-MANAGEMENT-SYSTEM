import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const EmployeeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', gender: '', dateOfBirth: '', address: '',
    department: '', position: '', salary: '', dateHired: ''
  });
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDepartments();
    if (id) fetchEmployee();
  }, [id]);

  const fetchDepartments = async () => {
    const res = await api.get('/departments');
    setDepartments(res.data);
  };

  const fetchEmployee = async () => {
    const res = await api.get(`/employees/${id}`);
    setForm(res.data);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (id) {
        await api.put(`/employees/${id}`, form);
      } else {
        await api.post('/employees', form);
      }
      navigate('/employees');
    } catch (err) {
      alert(err.response?.data?.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 shadow rounded">
      <h1 className="text-2xl font-bold mb-4">{id ? 'Edit' : 'Add'} Employee</h1>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="fullName" placeholder="Full Name" value={form.fullName} onChange={handleChange} className="p-2 border rounded" required />
          <input name="email" placeholder="Email" type="email" value={form.email} onChange={handleChange} className="p-2 border rounded" required />
          <input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} className="p-2 border rounded" />
          <select name="gender" value={form.gender} onChange={handleChange} className="p-2 border rounded">
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          <input name="dateOfBirth" type="date" value={form.dateOfBirth?.split('T')[0] || ''} onChange={handleChange} className="p-2 border rounded" />
          <input name="address" placeholder="Address" value={form.address} onChange={handleChange} className="p-2 border rounded" />
          <select name="department" value={form.department?._id || form.department} onChange={handleChange} className="p-2 border rounded">
            <option value="">Select Department</option>
            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <input name="position" placeholder="Position" value={form.position} onChange={handleChange} className="p-2 border rounded" />
          <input name="salary" type="number" placeholder="Salary" value={form.salary} onChange={handleChange} className="p-2 border rounded" />
          <input name="dateHired" type="date" value={form.dateHired?.split('T')[0] || ''} onChange={handleChange} className="p-2 border rounded" />
        </div>
        <div className="mt-4 flex gap-2">
          <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded">{loading ? 'Saving...' : 'Save'}</button>
          <button type="button" onClick={() => navigate('/employees')} className="bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeForm;