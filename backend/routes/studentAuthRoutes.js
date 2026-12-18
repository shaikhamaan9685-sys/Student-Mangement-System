const express = require('express');
const router = express.Router();
const { protectStudent } = require('../middleware/studentAuth');
const {
  login, logout, getProfile, getMyAttendance, getMyCourses
} = require('../controllers/studentAuthController');

router.post('/login', login);
router.post('/logout', protectStudent, logout);
router.get('/profile', protectStudent, getProfile);
router.get('/attendance', protectStudent, getMyAttendance);
router.get('/courses', protectStudent, getMyCourses);

module.exports = router;
