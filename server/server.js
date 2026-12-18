import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || '').split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : true }));
app.use(express.json({ limit: '1mb' }));

const supabaseUrl = process.env.SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'placeholder_key';
const isSupabaseConfigured = supabaseUrl !== 'https://placeholder.supabase.co' && supabaseKey !== 'placeholder_key';
const supabase = createClient(supabaseUrl, supabaseKey);

const fallbackUsers = [
  { id: 'demo_1', name: 'Demo Student', email: 'student@test.com', passwordHash: bcrypt.hashSync('123456', 10), role: 'student' },
  { id: 'demo_2', name: 'Demo Company', email: 'company@test.com', passwordHash: bcrypt.hashSync('123456', 10), role: 'company' },
  { id: 'demo_3', name: 'Demo Admin', email: 'admin@test.com', passwordHash: bcrypt.hashSync('123456', 10), role: 'admin' },
];
const fallbackStudents = [
  { id: 's1', name: 'Rahul Kumar', email: 'rahul@college.edu', branch: 'CSE', skills: ['React', 'Node.js', 'Java'], placementStatus: 'Selected', resumeScore: 88 },
  { id: 's2', name: 'Priya Sharma', email: 'priya@college.edu', branch: 'ECE', skills: ['Python', 'SQL', 'C++'], placementStatus: 'Shortlisted', resumeScore: 82 },
  { id: 's3', name: 'Amit Patel', email: 'amit@college.edu', branch: 'IT', skills: ['JavaScript', 'HTML/CSS'], placementStatus: 'Unplaced', resumeScore: 75 }
];
const fallbackCompanies = [
  { id: 'c1', name: 'Google', role: 'Software Engineer', package: '45.0', location: 'Bangalore', type: 'Full-time', eligibility: ['React', 'Data Structures', 'System Design'] },
  { id: 'c2', name: 'Microsoft', role: 'SDE Intern', package: '38.5', location: 'Hyderabad', type: 'Full-time', eligibility: ['C++', 'Algorithms', 'Azure'] },
  { id: 'c3', name: 'Amazon', role: 'Frontend Engineer', package: '32.0', location: 'Remote', type: 'Full-time', eligibility: ['React', 'JavaScript', 'CSS'] }
];
const fallbackPlacements = [
  { id: 'p1', studentId: 's1', companyId: 'c1', status: 'Selected', package: '45.0 LPA' },
  { id: 'p2', studentId: 's2', companyId: 'c2', status: 'Shortlisted', package: '38.5 LPA' }
];
const fallbackApplications = [];

const generateToken = (userId) => jwt.sign({ id: userId }, process.env.JWT_SECRET || 'secret_fallback', { expiresIn: '30d' });
const readBearerToken = (req) => req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null;
const requireAuth = (req, res, next) => {
  const token = readBearerToken(req);
  if (!token) return res.status(401).json({ message: 'Authentication required' });
  try {
    req.auth = jwt.verify(token, process.env.JWT_SECRET || 'secret_fallback');
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }
};
const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.auth?.role)) return res.status(403).json({ message: 'Insufficient permissions' });
  next();
};

app.get(["/", "/api"], (_req, res) => res.json({ status: "ok", message: "PlaceTrack AI API is active" }));

app.post(["/api/auth/register", "/auth/register"], async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name?.trim() || !email?.trim() || !password || !['student', 'company', 'admin'].includes(role)) return res.status(400).json({ message: 'Name, email, password, and a valid role are required' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured) {
      const { data: existingUsers } = await supabase.from('users').select('id').eq('email', cleanEmail);
      if (existingUsers?.length) return res.status(400).json({ message: 'Email already registered' });
      const hashedPassword = await bcrypt.hash(password, 12);
      const { data, error } = await supabase.from('users').insert([{ name: name.trim(), email: cleanEmail, password: [CREDENTIAL REDACTED], role }]).select();
      if (!error && data?.[0]) { const user = data[0]; return res.status(201).json({ _id: user.id, name: user.name, email: user.email, role: user.role, token: generateToken(user.id) }); }
      if (error) return res.status(500).json({ message: 'Unable to create account' });
    }
    const existing = fallbackUsers.find((u) => u.email === cleanEmail);
    if (existing) return res.status(400).json({ message: 'Email already registered' });
    const newUser = { id: `usr_${Date.now()}`, name: name.trim(), email: cleanEmail, passwordHash: await bcrypt.hash(password, 12), role };
    fallbackUsers.push(newUser);
    return res.status(201).json({ _id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, token: generateToken(newUser.id) });
  } catch (error) { console.error('Registration error:', error); return res.status(500).json({ message: 'Registration failed' }); }
});

app.post(["/api/auth/login", "/auth/login"], async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) return res.status(400).json({ message: 'Email and password are required' });
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('users').select('*').eq('email', cleanEmail).maybeSingle();
      if (!error && data && await bcrypt.compare(password, data.password)) return res.json({ _id: data.id, name: data.name, email: data.email, role: data.role, token: generateToken(data.id) });
    }
    const user = fallbackUsers.find((u) => u.email === cleanEmail);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Invalid email or password' });
    return res.json({ _id: user.id, name: user.name, email: user.email, role: user.role, token: generateToken(user.id) });
  } catch (error) { console.error('Login error:', error); return res.status(500).json({ message: 'Login failed' }); }
});

app.use(['/api/students', '/students', '/api/companies', '/companies', '/api/placements', '/placements', '/api/applications', '/applications'], requireAuth);

app.get(["/api/students", "/students"], async (_req, res) => {
  if (isSupabaseConfigured) { const { data, error } = await supabase.from('students').select('*'); if (!error && data) return res.json(data); }
  return res.json(fallbackStudents);
});
app.post(["/api/students", "/students"], requireRole('admin'), async (req, res) => {
  const payload = { ...req.body, resumeScore: Number(req.body.resumeScore) || 0 };
  if (!payload.name || !payload.email) return res.status(400).json({ message: 'Student name and email are required' });
  if (isSupabaseConfigured) { const { data, error } = await supabase.from('students').insert([payload]).select(); if (!error && data?.[0]) return res.status(201).json(data[0]); }
  const newStudent = { id: `st_${Date.now()}`, ...payload }; fallbackStudents.push(newStudent); return res.status(201).json(newStudent);
});
app.get(["/api/companies", "/companies"], async (_req, res) => {
  if (isSupabaseConfigured) { const { data, error } = await supabase.from('companies').select('*'); if (!error && data) return res.json(data); }
  return res.json(fallbackCompanies);
});
app.post(["/api/companies", "/companies"], requireRole('admin'), async (req, res) => {
  const payload = { ...req.body, package: Number(req.body.package) || 0 };
  if (!payload.name || !payload.role) return res.status(400).json({ message: 'Company name and role are required' });
  if (isSupabaseConfigured) { const { data, error } = await supabase.from('companies').insert([payload]).select(); if (!error && data?.[0]) return res.status(201).json(data[0]); }
  const newCompany = { id: `cmp_${Date.now()}`, ...payload }; fallbackCompanies.push(newCompany); return res.status(201).json(newCompany);
});
app.get(["/api/placements", "/placements"], async (_req, res) => {
  if (isSupabaseConfigured) { const { data, error } = await supabase.from('placements').select('*'); if (!error && data) return res.json(data); }
  return res.json(fallbackPlacements);
});

app.get(["/api/applications", "/applications"], async (req, res) => {
  if (isSupabaseConfigured) {
    const query = supabase.from('applications').select('*').order('created_at', { ascending: false });
    const { data, error } = await (req.auth.role === 'student' ? query.eq('student_id', req.auth.id) : query);
    if (!error && data) return res.json(data);
  }
  const results = req.auth.role === 'student' ? fallbackApplications.filter((item) => item.student_id === req.auth.id) : fallbackApplications;
  return res.json(results);
});
app.post(["/api/applications", "/applications"], requireRole('student'), async (req, res) => {
  const { company_id } = req.body;
  if (!company_id) return res.status(400).json({ message: 'Company is required' });
  const payload = { student_id: req.auth.id, company_id, status: 'Applied' };
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('applications').insert([payload]).select().maybeSingle();
    if (!error && data) return res.status(201).json(data);
    if (error?.code === '23505') return res.status(409).json({ message: 'You have already applied to this opportunity' });
  }
  if (fallbackApplications.some((item) => item.student_id === payload.student_id && item.company_id === company_id)) return res.status(409).json({ message: 'You have already applied to this opportunity' });
  const application = { id: `app_${Date.now()}`, ...payload, created_at: new Date().toISOString() }; fallbackApplications.push(application); return res.status(201).json(application);
});
app.patch(["/api/applications/:id", "/applications/:id"], requireRole('admin', 'company'), async (req, res) => {
  const allowed = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid application status' });
  if (isSupabaseConfigured) { const { data, error } = await supabase.from('applications').update({ status: req.body.status, updated_at: new Date().toISOString() }).eq('id', req.params.id).select().maybeSingle(); if (!error && data) return res.json(data); }
  const application = fallbackApplications.find((item) => item.id === req.params.id); if (!application) return res.status(404).json({ message: 'Application not found' }); application.status = req.body.status; application.updated_at = new Date().toISOString(); return res.json(application);
});

const internshipsFile = path.join(__dirname, 'internships.json');
app.get(["/api/internships", "/internships"], requireAuth, (_req, res) => { let internships = []; try { if (fs.existsSync(internshipsFile)) internships = JSON.parse(fs.readFileSync(internshipsFile, 'utf8')); } catch { internships = []; } return res.json(internships); });
app.post(["/api/internships", "/internships"], requireRole('admin'), (req, res) => { const item = { id: `int_${Date.now()}`, ...req.body, created_at: new Date().toISOString() }; let internships = []; try { if (fs.existsSync(internshipsFile)) internships = JSON.parse(fs.readFileSync(internshipsFile, 'utf8')); } catch {} internships.push(item); fs.writeFileSync(internshipsFile, JSON.stringify(internships, null, 2)); return res.status(201).json(item); });

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) app.listen(PORT, () => console.log(`PlaceTrack AI API running on port ${PORT}`));
export default app;
