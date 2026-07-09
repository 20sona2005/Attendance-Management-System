import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getStudents } from '../services/studentService';
import { getAttendance } from '../services/attendanceService';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalRecords: 0,
    todayPresent: 0,
    todayAbsent: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const students = await getStudents();
        const today = new Date().toISOString().split('T')[0];
        const todayAttendance = await getAttendance(today);
        const allAttendance = await getAttendance();

        const present = todayAttendance.filter((a) => a.status === 'Present').length;
        const absent = todayAttendance.filter((a) => a.status === 'Absent').length;

        setStats({
          totalStudents: students.length,
          totalRecords: allAttendance.length,
          todayPresent: present,
          todayAbsent: absent,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <Layout title="Admin Dashboard"><p>Loading...</p></Layout>;
  }

  return (
    <Layout title="Admin Dashboard">
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Students</h3>
          <p className="stat-value">{stats.totalStudents}</p>
        </div>
        <div className="stat-card">
          <h3>Attendance Records</h3>
          <p className="stat-value">{stats.totalRecords}</p>
        </div>
        <div className="stat-card present">
          <h3>Today Present</h3>
          <p className="stat-value">{stats.todayPresent}</p>
        </div>
        <div className="stat-card absent">
          <h3>Today Absent</h3>
          <p className="stat-value">{stats.todayAbsent}</p>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
