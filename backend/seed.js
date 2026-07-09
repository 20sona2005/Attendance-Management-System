require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Student = require('./models/Student');
const Attendance = require('./models/Attendance');

const seedData = async () => {
  await connectDB();

  await Attendance.deleteMany();
  await Student.deleteMany();
  await User.deleteMany();

  // Remove stale indexes from previous schema versions
  try {
    await Attendance.collection.dropIndexes();
  } catch (err) {
    // Collection may not exist yet
  }

  const adminPassword = await bcrypt.hash('admin123', 10);
  const studentPassword = await bcrypt.hash('student123', 10);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@school.com',
    password: adminPassword,
    role: 'admin',
  });

  const studentsData = [
    { name: 'John Doe', email: 'john@school.com', rollNumber: 'CS001', department: 'Computer Science' },
    { name: 'Jane Smith', email: 'jane@school.com', rollNumber: 'CS002', department: 'Computer Science' },
    { name: 'Mike Wilson', email: 'mike@school.com', rollNumber: 'IT001', department: 'Information Technology' },
  ];

  const students = [];

  for (const data of studentsData) {
    const user = await User.create({
      name: data.name,
      email: data.email,
      password: studentPassword,
      role: 'student',
    });

    const student = await Student.create({
      userId: user._id,
      ...data,
    });
    students.push(student);
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  await Attendance.create([
    { studentId: students[0]._id, date: today, status: 'Present' },
    { studentId: students[1]._id, date: today, status: 'Present' },
    { studentId: students[2]._id, date: today, status: 'Absent' },
    { studentId: students[0]._id, date: yesterday, status: 'Present' },
    { studentId: students[1]._id, date: yesterday, status: 'Absent' },
  ]);

  console.log('Sample data seeded successfully!');
  console.log('\n--- Login Credentials ---');
  console.log('Admin:  admin@school.com / admin123');
  console.log('Student: john@school.com / student123');
  console.log('Student: jane@school.com / student123');
  console.log('Student: mike@school.com / student123');
  console.log(`\nAdmin ID: ${admin._id}`);

  process.exit(0);
};

seedData().catch((err) => {
  console.error(err);
  process.exit(1);
});
