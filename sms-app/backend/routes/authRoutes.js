const express = require('express');
const router = express.Router();
const { register, login, logout, getProfile, checkSetup } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.get('/check-setup', checkSetup);
router.post('/login', login);
router.post('/logout', protect, logout);
router.get('/profile', protect, getProfile);

module.exports = router;
