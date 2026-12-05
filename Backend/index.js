require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const { User, Appointment } = require('./models');
const { getConfiguredAssistantModels, generateAssistantResponse } = require('./assistant');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || true }));
app.use(express.json({ limit: '10mb' }));

const memoryUsers = [];
const memoryAppointments = [];
let mongoConnected = false;
const assistantRequestTimes = new Map();

async function connectDatabase() {
  if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required in production');
  }
  if (!process.env.MONGO_URI) {
    if (process.env.NODE_ENV === 'production') throw new Error('MONGO_URI is required in production');
    console.log('MONGO_URI not set - using in-memory demo data');
    return;
  }
  try {
    await mongoose.connect(process.env.MONGO_URI);
    mongoConnected = true;
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    if (process.env.NODE_ENV === 'production') throw error;
  }
}

const getJwtSecret = () => {
  if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required in production');
  }
  return process.env.JWT_SECRET || 'dev-secret';
};
const signToken = (id) => jwt.sign({ id }, getJwtSecret(), { expiresIn: '7d' });

function validateDataUrl(dataUrl, allowedTypes, maxBytes) {
  if (!dataUrl) return null;
  const match = new RegExp(`^data:(${allowedTypes.join('|')});base64,([A-Za-z0-9+/=]+)$`).exec(dataUrl);
  if (!match) return null;
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > maxBytes) return null;
  return { contentType: match[1], buffer };
}

function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Authentication required' });
  try {
    req.userId = jwt.verify(token, getJwtSecret()).id;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired session' });
  }
}

function allowAssistantRequest(userId) {
  const now = Date.now();
  const recent = (assistantRequestTimes.get(userId) || []).filter((time) => now - time < 60_000);
  if (recent.length >= 12) return false;
  recent.push(now);
  assistantRequestTimes.set(userId, recent);
  return true;
}

app.get('/api/health', (_req, res) => res.json({ ok: true, database: mongoConnected ? 'mongodb' : 'memory' }));

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const phoneDigits = typeof phone === 'string' ? phone.replace(/\D/g, '') : '';
    if (
      typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      phoneDigits.length < 7 || phoneDigits.length > 15 ||
      typeof password !== 'string' || password.length < 6
    ) {
      return res.status(400).json({ message: 'Please provide valid registration details' });
    }
    const hash = await bcrypt.hash(password, 10);
    let user;
    if (mongoConnected) {
      if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: 'Email is already registered' });
      user = await User.create({ name: name.trim(), email: normalizedEmail, phone: phone.trim(), password: hash });
    } else {
      if (memoryUsers.find((item) => item.email === normalizedEmail)) return res.status(409).json({ message: 'Email is already registered' });
      user = { _id: String(Date.now()), name: name.trim(), email: normalizedEmail, phone: phone.trim(), password: hash, age: '', gender: '', address: '' };
      memoryUsers.push(user);
    }
    const safeUser = { id: user._id, name: user.name, email: user.email, phone: user.phone, age: user.age, gender: user.gender, address: user.address, avatar: user.avatar };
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
    const safeUser = { id: user._id, name: user.name, email: user.email, phone: user.phone, age: user.age, gender: user.gender, address: user.address, avatar: user.avatar };
    res.json({ token: signToken(String(user._id)), user: safeUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/profile', auth, async (req, res) => {
  const user = mongoConnected ? await User.findById(req.userId).select('-password') : memoryUsers.find((item) => String(item._id) === req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ id: user._id, name: user.name, email: user.email, phone: user.phone, age: user.age, gender: user.gender, address: user.address, avatar: user.avatar });
});

app.put('/api/profile', auth, async (req, res) => {
  const body = req.body || {};
  const updates = (({ name, phone, age, gender, address }) => ({ name, phone, age, gender, address }))(body);
  if (updates.name !== undefined && (typeof updates.name !== 'string' || updates.name.trim().length < 2 || updates.name.trim().length > 100)) {
    return res.status(400).json({ message: 'Name must be between 2 and 100 characters' });
  }
  if (updates.phone !== undefined) {
    const digits = typeof updates.phone === 'string' ? updates.phone.replace(/\D/g, '') : '';
    if (digits.length < 7 || digits.length > 15) return res.status(400).json({ message: 'Enter a valid phone number' });
  }
  if (updates.age !== undefined && updates.age !== '' && (!/^\d{1,3}$/.test(String(updates.age)) || Number(updates.age) < 1 || Number(updates.age) > 120)) {
    return res.status(400).json({ message: 'Age must be between 1 and 120' });
  }
  if (updates.gender !== undefined && !['', 'Female', 'Male', 'Other'].includes(updates.gender)) {
    return res.status(400).json({ message: 'Choose a valid gender option' });
  }
  if (updates.address !== undefined && (typeof updates.address !== 'string' || updates.address.length > 500)) {
    return res.status(400).json({ message: 'Address must be no longer than 500 characters' });
  }
  if (updates.name) updates.name = updates.name.trim();
  if (updates.phone) updates.phone = updates.phone.trim();
  if (body.avatar !== undefined) {
    const avatar = validateDataUrl(body.avatar, ['image/png', 'image/jpeg', 'image/webp'], 2 * 1024 * 1024);
    if (!avatar) return res.status(400).json({ message: 'Profile image must be PNG, JPG or WebP and no larger than 2 MB' });
    updates.avatar = body.avatar;
  }
  const user = mongoConnected
    ? await User.findByIdAndUpdate(req.userId, updates, { new: true, runValidators: true }).select('-password')
    : memoryUsers.find((item) => String(item._id) === req.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (!mongoConnected) Object.assign(user, updates);
  res.json({ id: user._id, name: user.name, email: user.email, phone: user.phone, age: user.age, gender: user.gender, address: user.address, avatar: user.avatar });
});

app.get('/api/appointments', auth, async (req, res) => {
  const appointments = mongoConnected
    ? await Appointment.find({ user: req.userId }).select('-reportData').sort({ date: -1, time: -1 })
    : memoryAppointments.filter((item) => item.user === req.userId).map(({ reportData, ...item }) => item);
  res.json(appointments);
});

app.post('/api/appointments', auth, async (req, res) => {
  const { doctorType, date, time, comments, reportName, reportData } = req.body;
  const doctorTypes = ['Cardiology', 'Neurology', 'Dermatology', 'Pediatrics', 'Dental Care', 'Orthopedics'];
  const parsedDate = typeof date === 'string' ? new Date(`${date}T00:00:00Z`) : new Date(NaN);
  const dateIsValid = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === date;
  if (!doctorTypes.includes(doctorType) || !dateIsValid || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time || '')) {
    return res.status(400).json({ message: 'Choose a valid specialty, date and time' });
  }
  if (comments !== undefined && (typeof comments !== 'string' || comments.length > 2000)) {
    return res.status(400).json({ message: 'Comments must be no longer than 2000 characters' });
  }
  let reportContentType;
  if (reportData) {
    const report = validateDataUrl(reportData, ['application/pdf', 'image/jpeg', 'image/png'], 3 * 1024 * 1024);
    if (!report || !reportName) return res.status(400).json({ message: 'Report must be a PDF, JPG or PNG no larger than 3 MB' });
    reportContentType = report.contentType;
  }
  let appointment;
  if (mongoConnected) {
    appointment = await Appointment.create({ user: req.userId, doctorType, date, time, comments, reportName, reportData, reportContentType });
  } else {
    appointment = { _id: String(Date.now()), user: req.userId, doctorType, date, time, comments, reportName, reportData, reportContentType, status: 'Confirmed', createdAt: new Date() };
    memoryAppointments.push(appointment);
  }
  const { reportData: _reportData, ...safeAppointment } = appointment.toObject ? appointment.toObject() : appointment;
  res.status(201).json(safeAppointment);
});

app.get('/api/appointments/:id/report', auth, async (req, res) => {
  const appointment = mongoConnected
    ? await Appointment.findOne({ _id: req.params.id, user: req.userId }).select('reportData reportName')
    : memoryAppointments.find((item) => item._id === req.params.id && item.user === req.userId);
  if (!appointment?.reportData) return res.status(404).json({ message: 'Report not found' });
  const [, encoded] = appointment.reportData.split(',');
  const contentType = appointment.reportContentType || appointment.reportData.match(/^data:([^;]+);base64,/)?.[1] || 'application/octet-stream';
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(appointment.reportName || 'report')}`);
  res.send(Buffer.from(encoded, 'base64'));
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

app.get('/api/assistant/models', auth, (_req, res) => {
  const models = getConfiguredAssistantModels().map(({ id, label }) => ({ id, label }));
  res.json({ models });
});

app.post('/api/assistant/chat', auth, async (req, res) => {
  const { model, messages } = req.body || {};
  const availableModels = getConfiguredAssistantModels();
  if (!availableModels.length) {
    return res.status(503).json({ message: 'The AI assistant is not configured yet. Add a supported provider API key on the server.' });
  }
  if (typeof model !== 'string' || !availableModels.some((item) => item.id === model)) {
    return res.status(400).json({ message: 'Choose an available AI model' });
  }
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 12 || messages.length % 2 !== 1) {
    return res.status(400).json({ message: 'Send up to six recent message exchanges' });
  }
  const validMessages = messages.every((message, index) => (
    message &&
    message.role === (index % 2 === 0 ? 'user' : 'assistant') &&
    typeof message.content === 'string' &&
    message.content.trim().length > 0 &&
    message.content.length <= 2000
  ));
  const totalLength = messages.reduce((total, message) => total + (typeof message?.content === 'string' ? message.content.length : 0), 0);
  if (!validMessages || messages[messages.length - 1]?.role !== 'user' || totalLength > 8000) {
    return res.status(400).json({ message: 'Check your message and try again' });
  }
  if (!allowAssistantRequest(String(req.userId))) {
    return res.status(429).json({ message: 'You have reached the assistant request limit. Please wait a minute and try again.' });
  }
  try {
    const reply = await generateAssistantResponse(model, messages.map(({ role, content }) => ({ role, content: content.trim() })));
    res.json({ reply });
  } catch (error) {
    console.error('AI assistant request failed:', error.status || error.message);
    res.status(error.message === 'Selected AI model is not configured' ? 400 : 503)
      .json({ message: 'The AI assistant is temporarily unavailable. Please try again shortly.' });
  }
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
}).catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exitCode = 1;
});
