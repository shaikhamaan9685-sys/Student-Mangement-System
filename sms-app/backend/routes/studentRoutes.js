const express = require('express');
const router = express.Router();
const {
  getStudents, getStudent, createStudent,
  updateStudent, deleteStudent, resetStudentPassword
} = require('../controllers/studentController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(getStudents).post(createStudent);
router.route('/:id').get(getStudent).put(updateStudent).delete(deleteStudent);
router.post('/:id/reset-password', resetStudentPassword);

module.exports = router;
