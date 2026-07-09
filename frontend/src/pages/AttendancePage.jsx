import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { getStudents } from '../services/studentService';
import { getAttendance, markAttendance } from '../services/attendanceService';

const AttendancePage = () => {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [students, setStudents] = useState([]);
  const [statusMap, setStatusMap] = useState({});
  const [records, setRecords] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async (selectedDate) => {
    setLoading(true);
    setError('');
    try {
      const [studentList, attendanceList] = await Promise.all([
        getStudents(),
        getAttendance(selectedDate),
      ]);

      setStudents(studentList);
      setRecords(attendanceList);

      const map = {};
      studentList.forEach((s) => {
        map[s._id] = 'Present';
      });
      attendanceList.forEach((a) => {
        const id = a.studentId?._id || a.studentId;
        map[id] = a.status;
      });
      setStatusMap(map);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(date);
  }, [date]);

  const handleStatusChange = (studentId, status) => {
    setStatusMap({ ...statusMap, [studentId]: status });
  };

  const handleSave = async () => {
    setMessage('');
    setError('');

    const attendanceRecords = students.map((s) => ({
      studentId: s._id,
      status: statusMap[s._id] || 'Present',
    }));

    try {
      await markAttendance(date, attendanceRecords);
      setMessage('Attendance saved successfully');
      loadData(date);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save attendance');
    }
  };

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString();

  return (
    <Layout title="Attendance">
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="attendance-toolbar">
          <div className="form-group">
            <label>Select Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
            Save Attendance
          </button>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : students.length === 0 ? (
          <p>Add students first before marking attendance.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>
                    <td>{student.rollNumber}</td>
                    <td>{student.name}</td>
                    <td>{student.department}</td>
                    <td>
                      <select
                        value={statusMap[student._id] || 'Present'}
                        onChange={(e) =>
                          handleStatusChange(student._id, e.target.value)
                        }
                      >
                        <option value="Present">Present</option>
                        <option value="Absent">Absent</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Attendance Records ({formatDate(date)})</h2>
        {records.length === 0 ? (
          <p>No records for this date.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Roll No</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record._id}>
                    <td>{record.studentId?.name || 'N/A'}</td>
                    <td>{record.studentId?.rollNumber || 'N/A'}</td>
                    <td>
                      <span className={`badge badge-${record.status.toLowerCase()}`}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AttendancePage;
