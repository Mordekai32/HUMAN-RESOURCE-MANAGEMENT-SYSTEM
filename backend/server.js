// backend/server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/SmartTech')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// ========== MODELS ==========

// User Model
const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'hr_manager', 'employee'], default: 'employee' },
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  createdAt: { type: Date, default: Date.now },
});
const User = mongoose.model('User', userSchema);

// Employee Model
const employeeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: String,
  gender: String,
  dateOfBirth: Date,
  address: String,
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  position: String,
  salary: Number,
  dateHired: Date,
  documents: [{ name: String, url: String }],
});
const Employee = mongoose.model('Employee', employeeSchema);

// Department Model
const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: String,
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
});
const Department = mongoose.model('Department', departmentSchema);

// Attendance Model
const attendanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  date: { type: Date, default: Date.now },
  checkIn: Date,
  checkOut: Date,
  status: { type: String, enum: ['present', 'late', 'absent'], default: 'absent' },
  lateMinutes: { type: Number, default: 0 },
});
const Attendance = mongoose.model('Attendance', attendanceSchema);

// Leave Model
const leaveSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  type: { type: String, enum: ['sick', 'annual', 'emergency', 'maternity'], required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  reason: String,
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  appliedOn: { type: Date, default: Date.now },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  comment: String,
});
const Leave = mongoose.model('Leave', leaveSchema);

// Payroll Model
const payrollSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  basicSalary: Number,
  deductions: Number,
  tax: Number,
  netSalary: Number,
  status: { type: String, enum: ['draft', 'generated', 'paid'], default: 'draft' },
  payslipUrl: String,
  generatedOn: { type: Date, default: Date.now },
});
const Payroll = mongoose.model('Payroll', payrollSchema);

// Message Model
const messageSchema = new mongoose.Schema({
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: String,
  content: String,
  read: { type: Boolean, default: false },
  sentAt: { type: Date, default: Date.now },
});
const Message = mongoose.model('Message', messageSchema);

// Announcement Model
const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: Date,
});
const Announcement = mongoose.model('Announcement', announcementSchema);

// Notification Model
const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: String,
  type: String,
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});
const Notification = mongoose.model('Notification', notificationSchema);

// ========== MIDDLEWARE ==========
const authenticate = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secretkey');
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) return res.status(401).json({ error: 'User not found' });
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
    }
    next();
  };
};

// Helper: Create notification
const createNotification = async (userId, message, type) => {
  const notification = new Notification({ user: userId, message, type });
  await notification.save();
};

// ========== AUTH ROUTES ==========
app.post('/api/auth/register', async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already exists' });
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ fullName, email, password: hashed, role: role || 'employee' });
    await user.save();
    const employee = new Employee({ userId: user._id, fullName, email });
    await employee.save();
    user.employeeId = employee._id;
    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET || 'secretkey', { expiresIn: '7d' });
    // ✅ Include employeeId in the response
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        fullName: user.fullName, 
        email: user.email, 
        role: user.role,
        employeeId: user.employeeId 
      } 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/logout', authenticate, async (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

app.post('/api/auth/reset-password', authenticate, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    const valid = await bcrypt.compare(oldPassword, user.password);
    if (!valid) return res.status(401).json({ error: 'Incorrect old password' });
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== FORGOT PASSWORD & RESET PASSWORD ==========
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'Email not found' });
    
    const resetToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'secretkey',
      { expiresIn: '1h' }
    );
    
    console.log(`🔐 Reset token for ${email}: ${resetToken}`);
    
    res.json({ 
      message: 'Password reset link sent (demo: use token below)',
      token: resetToken
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/reset-password/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secretkey');
    const user = await User.findById(decoded.userId);
    if (!user) return res.status(400).json({ error: 'Invalid or expired token' });
    
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    
    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid or expired token' });
  }
});

// ========== EMPLOYEE MANAGEMENT ==========
// ✅ New endpoint: Get logged-in employee's own profile
app.get('/api/employees/me', authenticate, async (req, res) => {
  try {
    const employee = await Employee.findById(req.user.employeeId).populate('department');
    if (!employee) return res.status(404).json({ error: 'Employee not found' });
    res.json(employee);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/employees', authenticate, authorize('admin', 'hr_manager'), async (req, res) => {
  const employees = await Employee.find().populate('department', 'name');
  res.json(employees);
});

app.get('/api/employees/:id', authenticate, async (req, res) => {
  const employee = await Employee.findById(req.params.id).populate('department');
  if (!employee) return res.status(404).json({ error: 'Not found' });
  if (req.user.role === 'employee' && req.user.employeeId?.toString() !== employee._id.toString()) {
    return res.status(403).json({ error: 'Access denied' });
  }
  res.json(employee);
});

app.post('/api/employees', authenticate, authorize('admin', 'hr_manager'), async (req, res) => {
  try {
    const { fullName, email, phone, gender, dateOfBirth, address, department, position, salary, dateHired } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'Email already used' });
    const defaultPassword = await bcrypt.hash('password123', 10);
    const user = new User({ fullName, email, password: defaultPassword, role: 'employee' });
    await user.save();
    const employee = new Employee({ userId: user._id, fullName, email, phone, gender, dateOfBirth, address, department, position, salary, dateHired });
    await employee.save();
    user.employeeId = employee._id;
    await user.save();
    res.status(201).json(employee);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/employees/:id', authenticate, authorize('admin', 'hr_manager'), async (req, res) => {
  const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(employee);
});

app.delete('/api/employees/:id', authenticate, authorize('admin'), async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (employee) {
    await User.findByIdAndDelete(employee.userId);
    await Employee.findByIdAndDelete(req.params.id);
  }
  res.json({ message: 'Deleted' });
});

// ========== DEPARTMENT MANAGEMENT ==========
app.get('/api/departments', authenticate, async (req, res) => {
  const departments = await Department.find().populate('manager');
  res.json(departments);
});

app.post('/api/departments', authenticate, authorize('admin', 'hr_manager'), async (req, res) => {
  const dept = new Department(req.body);
  await dept.save();
  res.status(201).json(dept);
});

app.put('/api/departments/:id', authenticate, authorize('admin', 'hr_manager'), async (req, res) => {
  const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(dept);
});

app.delete('/api/departments/:id', authenticate, authorize('admin'), async (req, res) => {
  await Department.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// ========== ATTENDANCE ==========
app.post('/api/attendance/checkin', authenticate, async (req, res) => {
  const today = new Date();
  today.setHours(0,0,0,0);
  const existing = await Attendance.findOne({ employee: req.user.employeeId, date: { $gte: today, $lt: new Date(today.getTime() + 86400000) } });
  if (existing && existing.checkIn) return res.status(400).json({ error: 'Already checked in today' });
  const checkInTime = new Date();
  let status = 'present';
  let lateMinutes = 0;
  const cutoff = new Date();
  cutoff.setHours(9, 0, 0, 0);
  if (checkInTime > cutoff) {
    status = 'late';
    lateMinutes = Math.floor((checkInTime - cutoff) / 60000);
  }
  if (existing) {
    existing.checkIn = checkInTime;
    existing.status = status;
    existing.lateMinutes = lateMinutes;
    await existing.save();
    res.json(existing);
  } else {
    const attendance = new Attendance({ employee: req.user.employeeId, checkIn: checkInTime, status, lateMinutes });
    await attendance.save();
    res.json(attendance);
  }
});

app.post('/api/attendance/checkout', authenticate, async (req, res) => {
  const today = new Date();
  today.setHours(0,0,0,0);
  const record = await Attendance.findOne({ employee: req.user.employeeId, date: { $gte: today, $lt: new Date(today.getTime() + 86400000) } });
  if (!record || !record.checkIn) return res.status(400).json({ error: 'No check-in found' });
  record.checkOut = new Date();
  await record.save();
  res.json(record);
});

app.get('/api/attendance/my', authenticate, async (req, res) => {
  const records = await Attendance.find({ employee: req.user.employeeId }).sort({ date: -1 });
  res.json(records);
});

app.get('/api/attendance/report', authenticate, authorize('admin', 'hr_manager'), async (req, res) => {
  const { startDate, endDate } = req.query;
  const query = {};
  if (startDate) query.date = { $gte: new Date(startDate) };
  if (endDate) query.date = { ...query.date, $lte: new Date(endDate) };
  const records = await Attendance.find(query).populate('employee', 'fullName');
  res.json(records);
});

// ========== LEAVE MANAGEMENT ==========
app.post('/api/leaves', authenticate, async (req, res) => {
  const leave = new Leave({ ...req.body, employee: req.user.employeeId });
  await leave.save();
  await createNotification(req.user._id, `Leave request submitted (${leave.type})`, 'leave');
  const hrUsers = await User.find({ role: 'hr_manager' });
  for (const hr of hrUsers) {
    await createNotification(hr._id, `${req.user.fullName} submitted a leave request`, 'leave');
  }
  res.status(201).json(leave);
});

app.get('/api/leaves', authenticate, async (req, res) => {
  let query = {};
  if (req.user.role === 'employee') {
    query = { employee: req.user.employeeId };
  }
  const leaves = await Leave.find(query).populate('employee', 'fullName').populate('approvedBy', 'fullName');
  res.json(leaves);
});

app.put('/api/leaves/:id/status', authenticate, authorize('admin', 'hr_manager'), async (req, res) => {
  const { status, comment } = req.body;
  const leave = await Leave.findById(req.params.id).populate('employee');
  if (!leave) return res.status(404).json({ error: 'Not found' });
  leave.status = status;
  leave.comment = comment;
  leave.approvedBy = req.user._id;
  await leave.save();
  await createNotification(leave.employee.userId, `Leave request ${status}: ${leave.type} from ${leave.startDate} to ${leave.endDate}`, 'leave');
  res.json(leave);
});

// ========== PAYROLL ==========
app.post('/api/payroll/generate', authenticate, authorize('admin', 'hr_manager'), async (req, res) => {
  const { month, year, employeeId } = req.body;
  const employee = await Employee.findById(employeeId);
  if (!employee) return res.status(404).json({ error: 'Employee not found' });
  const basic = employee.salary;
  const tax = basic * 0.1;
  const deductions = 0;
  const net = basic - tax - deductions;
  const payroll = new Payroll({
    employee: employeeId,
    month,
    year,
    basicSalary: basic,
    tax,
    deductions,
    netSalary: net,
    status: 'generated',
  });
  await payroll.save();
  await createNotification(employee.userId, `Payroll for ${month}/${year} generated. Net: ${net}`, 'payroll');
  res.json(payroll);
});

app.get('/api/payroll', authenticate, async (req, res) => {
  let query = {};
  if (req.user.role === 'employee') {
    query = { employee: req.user.employeeId };
  }
  const payrolls = await Payroll.find(query).populate('employee', 'fullName');
  res.json(payrolls);
});

app.get('/api/payroll/payslip/:id', authenticate, async (req, res) => {
  const payroll = await Payroll.findById(req.params.id).populate('employee');
  if (!payroll) return res.status(404).json({ error: 'Not found' });
  if (req.user.role !== 'admin' && req.user.role !== 'hr_manager' && payroll.employee.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: 'Access denied' });
  }
  res.json(payroll);
});

// ========== COMMUNICATION ==========
app.post('/api/messages', authenticate, async (req, res) => {
  const { to, subject, content } = req.body;
  const message = new Message({ from: req.user._id, to, subject, content });
  await message.save();
  await createNotification(to, `New message from ${req.user.fullName}: ${subject}`, 'message');
  res.status(201).json(message);
});

app.get('/api/messages', authenticate, async (req, res) => {
  const messages = await Message.find({ $or: [{ from: req.user._id }, { to: req.user._id }] }).populate('from to', 'fullName');
  res.json(messages);
});

app.put('/api/messages/:id/read', authenticate, async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (message.to.toString() !== req.user._id.toString()) return res.status(403).json({ error: 'Not allowed' });
  message.read = true;
  await message.save();
  res.json(message);
});

// Announcements
app.get('/api/announcements', authenticate, async (req, res) => {
  const announcements = await Announcement.find({ $or: [{ expiresAt: { $gt: new Date() } }, { expiresAt: null }] }).populate('createdBy', 'fullName');
  res.json(announcements);
});

app.post('/api/announcements', authenticate, authorize('admin', 'hr_manager'), async (req, res) => {
  const announcement = new Announcement({ ...req.body, createdBy: req.user._id });
  await announcement.save();
  res.status(201).json(announcement);
});

// Notifications
app.get('/api/notifications', authenticate, async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(notifications);
});

app.put('/api/notifications/:id/read', authenticate, async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { read: true });
  res.json({ success: true });
});

// ========== REPORTS ==========
app.get('/api/reports/employees', authenticate, authorize('admin', 'hr_manager'), async (req, res) => {
  const employees = await Employee.find().populate('department');
  res.json(employees);
});

app.get('/api/reports/attendance', authenticate, authorize('admin', 'hr_manager'), async (req, res) => {
  const { start, end } = req.query;
  const filter = {};
  if (start) filter.date = { $gte: new Date(start) };
  if (end) filter.date = { ...filter.date, $lte: new Date(end) };
  const data = await Attendance.find(filter).populate('employee');
  res.json(data);
});

app.get('/api/reports/payroll', authenticate, authorize('admin', 'hr_manager'), async (req, res) => {
  const { year } = req.query;
  const filter = year ? { year: parseInt(year) } : {};
  const data = await Payroll.find(filter).populate('employee');
  res.json(data);
});

app.get('/api/reports/leaves', authenticate, authorize('admin', 'hr_manager'), async (req, res) => {
  const { status, startDate, endDate } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (startDate) filter.startDate = { $gte: new Date(startDate) };
  if (endDate) filter.endDate = { $lte: new Date(endDate) };
  const data = await Leave.find(filter).populate('employee');
  res.json(data);
});

// ========== USER MANAGEMENT (Admin) ==========
app.get('/api/users', authenticate, authorize('admin'), async (req, res) => {
  const users = await User.find().select('-password').populate('employeeId');
  res.json(users);
});

app.put('/api/users/:id/role', authenticate, authorize('admin'), async (req, res) => {
  const { role } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
  res.json(user);
});

app.delete('/api/users/:id', authenticate, authorize('admin'), async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
});

// ========== SEED DEFAULT USERS (Admin & HR Manager) ==========
const seedDefaultUsers = async () => {
  const adminEmail = 'admin@smarttech.com';
  const hrEmail = 'hr@smarttech.com';
  
  const adminExists = await User.findOne({ email: adminEmail });
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    const adminUser = new User({
      fullName: 'System Administrator',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin'
    });
    await adminUser.save();
    const adminEmployee = new Employee({
      userId: adminUser._id,
      fullName: 'System Administrator',
      email: adminEmail,
      position: 'Administrator',
      salary: 0,
      dateHired: new Date()
    });
    await adminEmployee.save();
    adminUser.employeeId = adminEmployee._id;
    await adminUser.save();
    console.log('✅ Default Admin user created: admin@smarttech.com / Admin123!');
  } else {
    console.log('ℹ️ Admin user already exists');
  }
  
  const hrExists = await User.findOne({ email: hrEmail });
  if (!hrExists) {
    const hashedPassword = await bcrypt.hash('HR123!', 10);
    const hrUser = new User({
      fullName: 'HR Manager',
      email: hrEmail,
      password: hashedPassword,
      role: 'hr_manager'
    });
    await hrUser.save();
    const hrEmployee = new Employee({
      userId: hrUser._id,
      fullName: 'HR Manager',
      email: hrEmail,
      position: 'HR Manager',
      salary: 0,
      dateHired: new Date()
    });
    await hrEmployee.save();
    hrUser.employeeId = hrEmployee._id;
    await hrUser.save();
    console.log('✅ Default HR Manager created: hr@smarttech.com / HR123!');
  } else {
    console.log('ℹ️ HR Manager user already exists');
  }
};

// ========== START SERVER AFTER SEEDING ==========
const PORT = process.env.PORT || 5000;

seedDefaultUsers()
  .then(() => {
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('Failed to seed default users:', err);
    app.listen(PORT, () => console.log(`⚠️ Server running on port ${PORT} (seeding failed)`));
  });