import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { getStudentAttendance } from '../services/attendanceService';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAttendance = async () => {
      if (!user?.studentId) {
        setError('Student profile not linked');
        setLoading(false);
        return;
      }

      try {
        const result = await getStudentAttendance(user.studentId);
        setData(result);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load attendance');
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, [user]);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString();
  };

  if (loading) {
    return <Layout title="My Attendance"><p>Loading...</p></Layout>;
  }

  if (error) {
    return <Layout title="My Attendance"><div className="alert alert-error">{error}</div></Layout>;
  }

  return (
    <Layout title="My Attendance">
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Days</h3>
          <p className="stat-value">{data.stats.total}</p>
        </div>
        <div className="stat-card present">
          <h3>Present</h3>
          <p className="stat-value">{data.stats.present}</p>
        </div>
        <div className="stat-card absent">
          <h3>Absent</h3>
          <p className="stat-value">{data.stats.absent}</p>
        </div>
        <div className="stat-card">
          <h3>Attendance %</h3>
          <p className="stat-value">{data.stats.percentage}%</p>
        </div>
      </div>

      <div className="card">
        <h2>Attendance History</h2>
        {data.attendance.length === 0 ? (
          <p>No attendance records yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.attendance.map((record) => (
                <tr key={record._id}>
                  <td>{formatDate(record.date)}</td>
                  <td>
                    <span className={`badge badge-${record.status.toLowerCase()}`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
};

export default StudentDashboard;
