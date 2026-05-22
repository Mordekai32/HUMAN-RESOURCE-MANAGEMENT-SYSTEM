import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Payroll = () => {
  const { user } = useAuth();
  const [payrolls, setPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [generateForm, setGenerateForm] = useState({ employeeId: '', month: new Date().getMonth()+1, year: new Date().getFullYear() });
  const [showGenerate, setShowGenerate] = useState(false);

  useEffect(() => {
    fetchPayrolls();
    if (user.role !== 'employee') fetchEmployees();
  }, []);

  const fetchPayrolls = async () => {
    const res = await api.get('/payroll');
    setPayrolls(res.data);
  };

  const fetchEmployees = async () => {
    const res = await api.get('/employees');
    setEmployees(res.data);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/payroll/generate', generateForm);
      setShowGenerate(false);
      fetchPayrolls();
    } catch (err) {
      alert(err.response?.data?.error);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Payroll</h1>
        {(user.role === 'admin' || user.role === 'hr_manager') && (
          <button onClick={() => setShowGenerate(!showGenerate)} className="bg-blue-600 text-white px-4 py-2 rounded">Generate Payroll</button>
        )}
      </div>

      {showGenerate && (
        <form onSubmit={handleGenerate} className="bg-white p-4 shadow rounded mb-6">
          <h2 className="text-xl font-semibold mb-2">Generate Payslip</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select value={generateForm.employeeId} onChange={e => setGenerateForm({...generateForm, employeeId: e.target.value})} className="p-2 border rounded" required>
              <option value="">Select Employee</option>
              {employees.map(emp => <option key={emp._id} value={emp._id}>{emp.fullName}</option>)}
            </select>
            <input type="number" min="1" max="12" value={generateForm.month} onChange={e => setGenerateForm({...generateForm, month: parseInt(e.target.value)})} className="p-2 border rounded" required />
            <input type="number" value={generateForm.year} onChange={e => setGenerateForm({...generateForm, year: parseInt(e.target.value)})} className="p-2 border rounded" required />
          </div>
          <button type="submit" className="mt-3 bg-green-600 text-white px-4 py-2 rounded">Generate</button>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2">Employee</th>
              <th className="p-2">Month/Year</th>
              <th className="p-2">Basic</th>
              <th className="p-2">Tax</th>
              <th className="p-2">Net Salary</th>
              <th className="p-2">Status</th>
              <th className="p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {payrolls.map(p => (
              <tr key={p._id} className="border-b">
                <td className="p-2">{p.employee?.fullName}</td>
                <td className="p-2">{p.month}/{p.year}</td>
                <td className="p-2">${p.basicSalary?.toLocaleString()}</td>
                <td className="p-2">${p.tax?.toLocaleString()}</td>
                <td className="p-2">${p.netSalary?.toLocaleString()}</td>
                <td className="p-2">{p.status}</td>
                <td className="p-2">
                  <button onClick={async () => {
                    const res = await api.get(`/payroll/payslip/${p._id}`);
                    alert(JSON.stringify(res.data, null, 2));
                  }} className="text-blue-600">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Payroll;