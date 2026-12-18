const express = require('express');
const router = express.Router();
const {
  getAttendance, getAttendanceById, markAttendance,
  updateAttendance, deleteAttendance
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(getAttendance).post(markAttendance);
router.route('/:id').get(getAttendanceById).put(updateAttendance).delete(deleteAttendance);

module.exports = router;
