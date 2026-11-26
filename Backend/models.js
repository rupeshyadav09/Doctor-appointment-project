const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  password: { type: String, required: true },
  age: String,
  gender: String,
  address: String,
  avatar: String
}, { timestamps: true });

const appointmentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorType: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  comments: String,
  reportName: String,
  reportData: String,
  reportContentType: String,
  status: { type: String, enum: ['Confirmed', 'Pending', 'Completed', 'Cancelled'], default: 'Confirmed' }
}, { timestamps: true });

module.exports = {
  User: mongoose.models.User || mongoose.model('User', userSchema),
  Appointment: mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema)
};
