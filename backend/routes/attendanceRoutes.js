const express = require('express');
const {
  markAttendance,
  getAttendance,
  getStudentAttendance,
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', authorize('admin'), markAttendance);
router.get('/', authorize('admin'), getAttendance);
router.get('/student/:id', getStudentAttendance);

module.exports = router;
