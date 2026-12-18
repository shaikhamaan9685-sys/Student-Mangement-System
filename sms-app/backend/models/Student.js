const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Student name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  gender: {
    type: String,
    required: [true, 'Gender is required'],
    enum: ['Male', 'Female', 'Other']
  },
  dateOfBirth: {
    type: Date,
    required: [true, 'Date of birth is required'],
    validate: {
      validator: function(v) {
        if (!v) return false;
        const today = new Date();
        const minAge = new Date(today.getFullYear() - 14, today.getMonth(), today.getDate());
        return v <= minAge;
      },
      message: 'Student must be at least 14 years old'
    }
  },
  rollNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course is required']
  },
  classTeacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher',
    default: null
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true
  },
  // Student portal auth
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false
  },
  // Plain-text initial password returned to admin once
  initialPassword: {
    type: String,
    select: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

studentSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  next();
});

studentSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Student', studentSchema);
