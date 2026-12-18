const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const asyncHandler = require('../utils/asyncHandler');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// GET /api/auth/check-setup
exports.checkSetup = asyncHandler(async (req, res) => {
  const count = await Admin.countDocuments();
  res.json({
    success: true,
    setupComplete: count > 0,
    adminCount: count
  });
});

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email, and password are required');
  }
  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters');
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    res.status(400);
    throw new Error('Passwords do not match');
  }

  // Only the FIRST admin can register without authentication
  const existing = await Admin.countDocuments();
  if (existing > 0) {
    res.status(403);
    throw new Error('Registration is closed. The initial admin already exists.');
  }

  const existingEmail = await Admin.findOne({ email });
  if (existingEmail) {
    res.status(400);
    throw new Error('An admin with that email already exists');
  }

  const admin = await Admin.create({ name, email, password });
  const token = generateToken(admin._id);

  res.status(201).json({
    success: true,
    message: 'Admin registered successfully',
    token,
    admin: { id: admin._id, name: admin.name, email: admin.email }
  });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const admin = await Admin.findOne({ email }).select('+password');
  if (!admin || !(await admin.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid credentials');
  }

  res.json({
    success: true,
    message: 'Login successful',
    token: generateToken(admin._id),
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email
    }
  });
});

// POST /api/auth/logout
exports.logout = asyncHandler(async (req, res) => {
  // JWT is stateless; client just removes the token
  res.json({ success: true, message: 'Logged out successfully' });
});

// GET /api/auth/profile
exports.getProfile = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.admin._id);
  res.json({
    success: true,
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      createdAt: admin.createdAt
    }
  });
});
