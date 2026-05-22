import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Attendance = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    const res = await api.get('/attendance/my');
    setRecords(res.data);
    if (res.data.length > 0) setTodayRecord(res.data[0]);
  };

  const handleCheckIn = async () => {
    setLoading(true);
    try {
      await api.post('/attendance/checkin');
      fetchRecords();
    } catch (err) {
      alert(err.response?.data?.error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setLoading(true);
    try {
      await api.post('/attendance/checkout');
      fetchRecords();
    } catch (err) {
      alert(err.response?.data?.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Attendance</h1>
      <div className="bg-white p-4 shadow rounded mb-6">
        <h2 className="text-xl font-semibold mb-2">Today</h2>
        {todayRecord ? (
          <div>
            <p>Check In: {todayRecord.checkIn ? new Date(todayRecord.checkIn).toLocaleTimeString() : 'Not checked in'}</p>
            <p>Check Out: {todayRecord.checkOut ? new Date(todayRecord.checkOut).toLocaleTimeString() : 'Not checked out'}</p>
            <p>Status: {todayRecord.status}</p>
          </div>
        ) : (
          <p>No record for today</p>
        )}
        <div className="mt-3 flex gap-2">
          <button onClick={handleCheckIn} disabled={loading || todayRecord?.checkIn} className="bg-green-600 text-white px-4 py-2 rounded disabled:bg-gray-400">Check In</button>
          <button onClick={handleCheckOut} disabled={loading || !todayRecord?.checkIn || todayRecord?.checkOut} className="bg-red-600 text-white px-4 py-2 rounded disabled:bg-gray-400">Check Out</button>
        </div>
      </div>
      <h2 className="text-xl font-semibold mb-2">History</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2">Date</th>
              <th className="p-2">Check In</th>
              <th className="p-2">Check Out</th>
              <th className="p-2">Status</th>
              <th className="p-2">Late (min)</th>
            </tr>
          </thead>
          <tbody>
            {records.map(rec => (
              <tr key={rec._id} className="border-b">
                <td className="p-2">{new Date(rec.date).toLocaleDateString()}</td>
                <td className="p-2">{rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString() : '-'}</td>
                <td className="p-2">{rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString() : '-'}</td>
                <td className="p-2">{rec.status}</td>
                <td className="p-2">{rec.lateMinutes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Attendance;