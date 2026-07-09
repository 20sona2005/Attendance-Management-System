const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Student = require('../models/Student');

// GET /api/students
const getStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/students
const createStudent = async (req, res) => {
  try {
    const { name, email, rollNumber, department, password } = req.body;

    if (!name || !email || !rollNumber || !department) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    const existingRoll = await Student.findOne({ rollNumber });
    if (existingRoll) {
      return res.status(400).json({ message: 'Roll number already exists' });
    }

    const hashedPassword = await bcrypt.hash(password || 'student123', 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'student',
    });

    const student = await Student.create({
      userId: user._id,
      name,
      email: email.toLowerCase(),
      rollNumber,
      department,
    });

    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/students/:id
const updateStudent = async (req, res) => {
  try {
    const { name, email, rollNumber, department } = req.body;

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (rollNumber && rollNumber !== student.rollNumber) {
      const existingRoll = await Student.findOne({ rollNumber });
      if (existingRoll) {
        return res.status(400).json({ message: 'Roll number already exists' });
      }
    }

    student.name = name || student.name;
    student.email = email ? email.toLowerCase() : student.email;
    student.rollNumber = rollNumber || student.rollNumber;
    student.department = department || student.department;
    await student.save();

    await User.findByIdAndUpdate(student.userId, {
      name: student.name,
      email: student.email,
    });

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/students/:id
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    await User.findByIdAndDelete(student.userId);
    await Student.findByIdAndDelete(req.params.id);

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
};
