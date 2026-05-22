import { useState } from 'react';
import api from '../api/axios';

const Reports = () => {
  const [reportType, setReportType] = useState('employees');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    try {
      let res;
      if (reportType === 'employees') res = await api.get('/reports/employees');
      else if (reportType === 'attendance') res = await api.get('/reports/attendance');
      else if (reportType === 'payroll') res = await api.get('/reports/payroll');
      else res = await api.get('/reports/leaves');
      setData(res.data);
    } catch (err) {
      alert('Error fetching report');
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    if (!data.length) return;
    const headers = Object.keys(data[0]);
    const csv = [headers.join(','), ...data.map(row => headers.map(h => JSON.stringify(row[h] || '')).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportType}_report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Reports</h1>
      <div className="flex gap-2 mb-4">
        <select value={reportType} onChange={e => setReportType(e.target.value)} className="p-2 border rounded">
          <option value="employees">Employee Report</option>
          <option value="attendance">Attendance Report</option>
          <option value="payroll">Payroll Report</option>
          <option value="leaves">Leave Report</option>
        </select>
        <button onClick={fetchReport} className="bg-blue-600 text-white px-4 py-2 rounded">Generate</button>
        {data.length > 0 && <button onClick={exportCSV} className="bg-green-600 text-white px-4 py-2 rounded">Export CSV</button>}
      </div>
      {loading && <div>Loading...</div>}
      {data.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border">
            <thead>
              <tr className="bg-gray-200">
                {Object.keys(data[0]).map(key => <th key={key} className="p-2 capitalize">{key}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.map((row, idx) => (
                <tr key={idx} className="border-b">
                  {Object.values(row).map((val, i) => <td key={i} className="p-2">{typeof val === 'object' ? JSON.stringify(val) : val}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Reports;