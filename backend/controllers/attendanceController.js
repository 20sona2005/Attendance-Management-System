const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

const normalizeDate = (dateInput) => {
  const d = new Date(dateInput);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

// POST /api/attendance
// Body: { date, records: [{ studentId, status }] }
const markAttendance = async (req, res) => {
  try {
    const { date, records } = req.body;

    if (!date || !records || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: 'Date and records are required' });
    }

    const attendanceDate = normalizeDate(date);
    const saved = [];
    const errors = [];

    for (const record of records) {
      try {
        const attendance = await Attendance.findOneAndUpdate(
          { studentId: record.studentId, date: attendanceDate },
          { status: record.status },
          { new: true, upsert: true, runValidators: true }
        );
        saved.push(attendance);
      } catch (err) {
        errors.push({ studentId: record.studentId, message: err.message });
      }
    }

    res.status(201).json({
      message: 'Attendance saved',
      saved,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/attendance?date=YYYY-MM-DD
const getAttendance = async (req, res) => {
  try {
    const filter = {};

    if (req.query.date) {
      filter.date = normalizeDate(req.query.date);
    }

    const attendance = await Attendance.find(filter)
      .populate('studentId', 'name rollNumber department email')
      .sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/attendance/student/:id
const getStudentAttendance = async (req, res) => {
  try {
    const studentId = req.params.id;

    // Students can only view their own attendance
    if (
      req.user.role === 'student' &&
      String(req.user.studentId) !== String(studentId)
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const attendance = await Attendance.find({ studentId })
      .sort({ date: -1 });

    const total = attendance.length;
    const present = attendance.filter((a) => a.status === 'Present').length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

    res.json({
      student,
      attendance,
      stats: { total, present, absent: total - present, percentage },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  markAttendance,
  getAttendance,
  getStudentAttendance,
};
