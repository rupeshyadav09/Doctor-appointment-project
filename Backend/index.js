require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const { User, Appointment } = require('./models');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || true }));
app.use(express.json({ limit: '10mb' }));

const memoryUsers = [];
const memoryAppointments = [];
let mongoConnected = false;

async function connectDatabase() {
  if (!process.env.MONGO_URI) {
    console.log('MONGO_URI not set - using in-memory demo data');
    return;
  }
  try {
    await mongoose.connect(process.env.MONGO_URI);
    mongoConnected = true;
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
  }
}

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });

function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Authentication required' });
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret').id;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired session' });
  }
}

app.get('/api/health', (_req, res) => res.json({ ok: true, database: mongoConnected ? 'mongodb' : 'memory' }));

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password || password.length < 6) {
      return res.status(400).json({ message: 'Please provide valid registration details' });
    }
    const hash = await bcrypt.hash(password, 10);
    let user;
    if (mongoConnected) {
      if (await User.findOne({ email })) return res.status(409).json({ message: 'Email is already registered' });
      user = await User.create({ name, email, phone, password: hash });
    } else {
      if (memoryUsers.find((item) => item.email === email.toLowerCase())) return res.status(409).json({ message: 'Email is already registered' });
      user = { _id: String(Date.now()), name, email: email.toLowerCase(), phone, password: hash, age: '', gender: '', address: '' };
      memoryUsers.push(user);
    }
    const safeUser = { id: user._id, name: user.name, email: user.email, phone: user.phone };
    res.status(201).json({ token: signToken(String(user._id)), user: safeUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = mongoConnected ? await User.findOne({ email: email?.toLowerCase() }) : memoryUsers.find((item) => item.email === email?.toLowerCase());
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });
    if (!(await bcrypt.compare(password || '', user.password))) return res.status(401).json({ message: 'Invalid email or password' });
    const safeUser = { id: user._id, name: user.name, email: user.email, phone: user.phone, age: user.age, gender: user.gender, address: user.address };
    res.json({ token: signToken(String(user._id)), user: safeUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/profile', auth, async (req, res) => {
  const user = mongoConnected ? await User.findById(req.userId).select('-password') : memoryUsers.find((item) => String(item._id) === req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ id: user._id, name: user.name, email: user.email, phone: user.phone, age: user.age, gender: user.gender, address: user.address });
});

app.put('/api/profile', auth, async (req, res) => {
  const updates = (({ name, phone, age, gender, address }) => ({ name, phone, age, gender, address }))(req.body);
  const user = mongoConnected
    ? await User.findByIdAndUpdate(req.userId, updates, { new: true, runValidators: true }).select('-password')
    : memoryUsers.find((item) => String(item._id) === req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (!mongoConnected) Object.assign(user, updates);
  res.json({ id: user._id, name: user.name, email: user.email, phone: user.phone, age: user.age, gender: user.gender, address: user.address });
});

app.get('/api/appointments', auth, async (req, res) => {
  const appointments = mongoConnected
    ? await Appointment.find({ user: req.userId }).sort({ date: -1, time: -1 })
    : memoryAppointments.filter((item) => item.user === req.userId);
  res.json(appointments);
});

app.post('/api/appointments', auth, async (req, res) => {
  const { doctorType, date, time, comments, reportName } = req.body;
  if (!doctorType || !date || !time) return res.status(400).json({ message: 'Doctor, date and time are required' });
  let appointment;
  if (mongoConnected) {
    appointment = await Appointment.create({ user: req.userId, doctorType, date, time, comments, reportName });
  } else {
    appointment = { _id: String(Date.now()), user: req.userId, doctorType, date, time, comments, reportName, status: 'Confirmed', createdAt: new Date() };
    memoryAppointments.push(appointment);
  }
  res.status(201).json(appointment);
});

app.get('/api/services', (_req, res) => {
  res.json([
    { name: 'Cardiology', description: 'Expert heart care, ECG and cardiac screening.', icon: 'heart' },
    { name: 'Neurology', description: 'Advanced diagnosis and treatment for nervous system conditions.', icon: 'brain' },
    { name: 'Dermatology', description: 'Complete skin, hair and nail care for every age.', icon: 'skin' },
    { name: 'Pediatrics', description: 'Compassionate medical care for infants and children.', icon: 'child' },
    { name: 'Dental Care', description: 'Preventive and restorative care for a healthy smile.', icon: 'tooth' },
    { name: 'Orthopedics', description: 'Specialized bone, joint and sports injury treatment.', icon: 'bone' }
  ]);
});

const distPath = path.join(__dirname, '..', 'Frontend', 'dist');
app.use(express.static(distPath));
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(distPath, 'index.html'));
});

connectDatabase().then(() => {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server running on port ${port}`));
});
