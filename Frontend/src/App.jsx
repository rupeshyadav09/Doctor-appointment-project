import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import {
  FiActivity, FiCalendar, FiChevronDown, FiClock, FiHeart, FiHome,
  FiLogOut, FiMenu, FiPhone, FiSearch, FiShield, FiStar, FiUser, FiX
} from 'react-icons/fi';
import './App.css';

const API = import.meta.env.VITE_API_URL || '';
const seedAppointments = [
  { _id: 'demo-1', doctorType: 'Cardiology', date: '2026-12-12', time: '10:30 AM', status: 'Confirmed', comments: 'Routine heart checkup' },
  { _id: 'demo-2', doctorType: 'Dermatology', date: '2026-10-18', time: '02:00 PM', status: 'Completed', comments: 'Follow-up consultation' }
];

function getSession() {
  try { return JSON.parse(localStorage.getItem('medicare-session')) || null; } catch { return null; }
}

async function apiRequest(path, options = {}) {
  const session = getSession();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (session?.token) headers.Authorization = `Bearer ${session.token}`;
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

function Logo({ light = false }) {
  return (
    <div className={`brand ${light ? 'brand-light' : ''}`}>
      <span className="brand-mark"><FiActivity /></span>
      <span>MediCare<span className="brand-dot">+</span></span>
    </div>
  );
}

function PublicHeader({ onMenu }) {
  return (
    <header className="public-header">
      <Logo />
      <nav>
        <a href="#home">Home</a><a href="#services">Services</a><a href="#doctors">Doctors</a><a href="#faq">FAQ</a>
      </nav>
      <div className="header-actions">
        <a className="phone-link" href="tel:+18005550199"><FiPhone /> (800) 555-0199</a>
        <a className="button button-outline" href="/login">Sign in</a>
        <button className="mobile-menu" onClick={onMenu} aria-label="Open menu"><FiMenu /></button>
      </div>
    </header>
  );
}

function AppHeader({ session, onLogout, onMenu }) {
  return (
    <header className="app-header">
      <button className="icon-button" onClick={onMenu} aria-label="Toggle sidebar"><FiMenu /></button>
      <div className="app-nav">
        <a href="/dashboard"><FiHome /> Profile</a>
        <a href="/book"><FiCalendar /> Book Appointment</a>
        <a href="/appointments"><FiClock /> My Appointments</a>
        <a href="/services"><FiActivity /> Services</a>
      </div>
      <div className="header-profile">
        <span className="avatar">{session?.user?.name?.[0] || 'P'}</span>
        <div><strong>{session?.user?.name || 'Patient'}</strong><small>Patient</small></div>
        <button className="icon-button" onClick={onLogout} aria-label="Logout"><FiLogOut /></button>
      </div>
    </header>
  );
}

function Sidebar({ open, onClose, session, onLogout }) {
  return (
    <>
      {open && <button className="sidebar-backdrop" aria-label="Close sidebar" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-head"><Logo /><button onClick={onClose}><FiX /></button></div>
        <div className="side-profile">
          <div className="side-avatar">{session?.user?.name?.[0] || 'P'}<span /></div>
          <strong>{session?.user?.name || 'Patient Name'}</strong>
          <small>Patient</small>
        </div>
        <nav>
          <a className="active" href="/dashboard"><FiUser /> My Profile</a>
          <a href="/book"><FiCalendar /> Book Appointment</a>
          <a href="/appointments"><FiClock /> My Appointments</a>
          <a href="/services"><FiActivity /> Services</a>
        </nav>
        <button className="logout" onClick={onLogout}><FiLogOut /> Logout</button>
      </aside>
    </>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const [faq, setFaq] = useState(0);
  const questions = [
    ['How do I book an appointment?', 'Choose a specialty, select a suitable date and time, then submit your appointment details.'],
    ['Can I cancel or reschedule?', 'Yes. Open My Appointments to review your bookings and contact support for changes.'],
    ['Do I need to upload reports?', 'Only if requested by your specialist. Supporting reports help doctors prepare for your visit.']
  ];
  return (
    <main id="home">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><i /> QUALITY HEALTHCARE FOR EVERYONE</span>
          <h1>Better Care.<br /><em>Brighter</em> Tomorrows.</h1>
          <p>Book appointments with trusted specialists and take control of your health journey.</p>
          <div className="hero-buttons">
            <button className="button button-primary" onClick={() => navigate('/book')}>Book Appointment <span>→</span></button>
            <a className="text-button" href="#doctors">Meet Our Doctors</a>
          </div>
          <div className="trust-row">
            <div className="trust-avatars"><b>A</b><b>M</b><b>J</b><b>S</b></div>
            <div><div className="stars">★★★★★</div><small><strong>4.9</strong> from 2,000+ patients</small></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-ring ring-one" /><div className="hero-ring ring-two" />
          <img src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=85" alt="Friendly doctor" />
          <div className="floating-card experience"><b>15+</b><span>Years of<br />Experience</span></div>
          <div className="floating-card available"><span className="pulse"><FiShield /></span><div><b>24/7</b><small>Emergency Support</small></div></div>
        </div>
      </section>
      <section className="stats">
        <div><b>50+</b><span>Specialist Doctors</span></div><div><b>20k+</b><span>Happy Patients</span></div>
        <div><b>30+</b><span>Health Services</span></div><div><b>98%</b><span>Patient Satisfaction</span></div>
      </section>
      <section className="services-section" id="services">
        <div className="section-heading"><div><span>OUR SERVICES</span><h2>Care for every need</h2></div><a href="/services">View all services →</a></div>
        <div className="service-grid">
          {[
            ['heart', 'Cardiology', 'Advanced heart care and prevention'],
            ['brain', 'Neurology', 'Expert care for the nervous system'],
            ['skin', 'Dermatology', 'Healthy skin, hair and nail solutions'],
            ['child', 'Pediatrics', 'Gentle care for growing children']
          ].map(([icon, title, text]) => (
            <article className="service-card" key={title}><div className="service-icon"><FiActivity /></div><h3>{title}</h3><p>{text}</p><button onClick={() => navigate('/book')}>Learn more →</button></article>
          ))}
        </div>
      </section>
      <section className="doctors-section" id="doctors">
        <div className="section-heading centered"><div><span>MEET OUR TEAM</span><h2>Trusted medical specialists</h2></div></div>
        <div className="doctor-grid">
          {[['Dr. Sarah Mitchell','Cardiology','https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=500&q=80'],['Dr. James Wilson','Neurology','https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=500&q=80'],['Dr. Emily Chen','Dermatology','https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=500&q=80']].map(([name, specialty, image]) => (
            <article className="doctor-card" key={name}><img src={image} alt={name} /><div><h3>{name}</h3><p>{specialty}</p><button onClick={() => navigate('/book')}><FiCalendar /> Book visit</button></div></article>
          ))}
        </div>
      </section>
      <section className="faq-section" id="faq">
        <div><span className="section-kicker">FREQUENTLY ASKED QUESTIONS</span><h2>Answers to common questions</h2></div>
        <div className="faq-list">{questions.map(([q, a], i) => (
          <div className={`faq-item ${faq === i ? 'open' : ''}`} key={q}>
            <button onClick={() => setFaq(faq === i ? -1 : i)}>{q}<FiChevronDown /></button>
            {faq === i && <p>{a}</p>}
          </div>
        ))}</div>
      </section>
      <section className="cta"><div><span>READY WHEN YOU ARE</span><h2>Take the first step toward better health</h2></div><button className="button button-white" onClick={() => navigate('/book')}>Book an appointment →</button></section>
    </main>
  );
}

function AuthPage({ mode, setSession }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isLogin = mode === 'login';
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.email.includes('@') || form.password.length < 6) return setError('Enter a valid email and password of at least 6 characters.');
    if (!isLogin && (!form.name || form.phone.length < 7)) return setError('Please enter your name and a valid phone number.');
    setLoading(true);
    try {
      let result;
      try { result = await apiRequest(`/api/auth/${isLogin ? 'login' : 'register'}`, { method: 'POST', body: JSON.stringify(form) }); }
      catch (apiError) {
        if (!isLogin) {
          const newSession = { token: 'demo-token', user: { id: 'demo-user', name: form.name, email: form.email, phone: form.phone } };
          localStorage.setItem('medicare-session', JSON.stringify(newSession));
          setSession(newSession); navigate('/dashboard'); return;
        }
        throw apiError;
      }
      localStorage.setItem('medicare-session', JSON.stringify(result));
      setSession(result); navigate('/dashboard');
    } catch (apiError) { setError(apiError.message); }
    finally { setLoading(false); }
  };
  return (
    <main className="auth-page">
      <section className="auth-art"><div className="auth-logo"><Logo light /></div><img src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=900&q=85" alt="Doctor" /><div className="auth-quote"><FiStar /><p>“Excellent care from the moment I walked in.”</p><small>— A MediCare patient</small></div></section>
      <section className="auth-form-wrap">
        <div className="auth-form">
          <span className="section-kicker">{isLogin ? 'WELCOME BACK' : 'CREATE ACCOUNT'}</span>
          <h1>{isLogin ? 'Sign in to MediCare' : 'Join MediCare+'}</h1>
          <p>{isLogin ? 'Access your profile and appointments.' : 'Create your patient account in a few steps.'}</p>
          <form onSubmit={submit}>
            {!isLogin && <label>Full name<input name="name" value={form.name} onChange={update} placeholder="Enter your full name" /></label>}
            <label>Email address<input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" /></label>
            {!isLogin && <label>Phone number<input name="phone" value={form.phone} onChange={update} placeholder="+1 (555) 000-0000" /></label>}
            <label>Password<input name="password" type="password" value={form.password} onChange={update} placeholder="At least 6 characters" /></label>
            {error && <div className="form-error">{error}</div>}
            <button className="button button-primary auth-submit" disabled={loading}>{loading ? 'Please wait...' : (isLogin ? 'Sign in' : 'Create account')} <span>→</span></button>
          </form>
          <div className="auth-switch">{isLogin ? 'New to MediCare?' : 'Already have an account?'} <button onClick={() => navigate(isLogin ? '/signup' : '/login')}>{isLogin ? 'Create account' : 'Sign in'}</button></div>
        </div>
      </section>
    </main>
  );
}

function Dashboard({ session, setSession }) {
  const [profile, setProfile] = useState(session?.user || {});
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    apiRequest('/api/profile').then(setProfile).catch(() => {});
  }, []);
  const save = async (event) => {
    event.preventDefault();
    try {
      const updated = await apiRequest('/api/profile', { method: 'PUT', body: JSON.stringify(profile) });
      setProfile(updated);
    } catch { /* Demo mode keeps the local form values. */ }
    const updatedSession = { ...session, user: profile };
    localStorage.setItem('medicare-session', JSON.stringify(updatedSession)); setSession(updatedSession);
    setEditing(false); setSaved(true); setTimeout(() => setSaved(false), 2500);
  };
  return (
    <div className="page-card profile-card">
      <div className="page-title"><div><span>PATIENT DETAILS</span><h1>My Profile</h1></div><button className="button button-outline" onClick={() => setEditing(!editing)}>{editing ? 'Cancel' : 'Edit profile'}</button></div>
      {saved && <div className="toast">Profile updated successfully</div>}
      <div className="profile-layout">
        <div className="profile-summary"><div className="profile-avatar">{profile.name?.[0] || 'P'}<button aria-label="Change photo">↟</button></div><h2>{profile.name}</h2><p>{profile.email}</p><span className="verified"><FiShield /> Verified patient</span></div>
        <form className="profile-form" onSubmit={save}>
          <label>Full name<input disabled={!editing} value={profile.name || ''} onChange={(e) => setProfile({...profile, name: e.target.value})} /></label>
          <label>Email address<input disabled value={profile.email || ''} /></label>
          <label>Phone number<input disabled={!editing} value={profile.phone || ''} onChange={(e) => setProfile({...profile, phone: e.target.value})} /></label>
          <label>Age<input disabled={!editing} type="number" value={profile.age || ''} onChange={(e) => setProfile({...profile, age: e.target.value})} /></label>
          <label>Gender<select disabled={!editing} value={profile.gender || ''} onChange={(e) => setProfile({...profile, gender: e.target.value})}><option value="">Select</option><option>Female</option><option>Male</option><option>Other</option></select></label>
          <label className="full">Address<textarea disabled={!editing} value={profile.address || ''} onChange={(e) => setProfile({...profile, address: e.target.value})} /></label>
          {editing && <button className="button button-primary" type="submit">Save changes</button>}
        </form>
      </div>
    </div>
  );
}

function BookAppointment({ session }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ doctorType: '', date: '', time: '', comments: '', reportName: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    if (!form.doctorType || !form.date || !form.time) return setError('Please select a doctor type, date and time.');
    if (new Date(`${form.date}T${form.time}`) < new Date()) return setError('Please choose a future appointment time.');
    setError('');
    try {
      await apiRequest('/api/appointments', { method: 'POST', body: JSON.stringify(form) });
    } catch {
      const saved = JSON.parse(localStorage.getItem('medicare-demo-appointments') || '[]');
      saved.unshift({ _id: `demo-${Date.now()}`, ...form, status: 'Confirmed', createdAt: new Date() });
      localStorage.setItem('medicare-demo-appointments', JSON.stringify(saved));
    }
    setSuccess(true);
  };
  return (
    <div className="page-card booking-card">
      {success ? (
        <div className="success-state"><div className="success-icon">✓</div><span>BOOKING CONFIRMED</span><h1>Your appointment is scheduled</h1><p>We look forward to seeing you at MediCare+.</p><button className="button button-primary" onClick={() => navigate('/appointments')}>View my appointments →</button></div>
      ) : (
        <>
          <div className="page-title"><div><span>NEW CONSULTATION</span><h1>Book an Appointment</h1></div></div>
          <form className="booking-form" onSubmit={submit}>
            <div className="form-section">
              <h3><b>1</b> Choose a specialist</h3>
              <label>Type of doctor<select name="doctorType" value={form.doctorType} onChange={update}><option value="">Select specialty</option><option>Cardiology</option><option>Neurology</option><option>Dermatology</option><option>Pediatrics</option><option>Dental Care</option><option>Orthopedics</option></select></label>
            </div>
            <div className="form-section">
              <h3><b>2</b> Select date and time</h3>
              <div className="two-col"><label>Date<input name="date" type="date" value={form.date} onChange={update} /></label><label>Time<input name="time" type="time" value={form.time} onChange={update} /></label></div>
            </div>
            <div className="form-section">
              <h3><b>3</b> Additional details</h3>
              <label>Comments<textarea name="comments" value={form.comments} onChange={update} placeholder="Describe symptoms or add a note for the doctor..." /></label>
              <label>Upload report<input name="reportName" type="file" onChange={(e) => setForm({...form, reportName: e.target.files?.[0]?.name || ''})} /></label>
            </div>
            {error && <div className="form-error">{error}</div>}
            <button className="button button-primary booking-submit" type="submit">Confirm appointment <span>→</span></button>
          </form>
        </>
      )}
    </div>
  );
}

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [year, setYear] = useState('All');
  useEffect(() => {
    apiRequest('/api/appointments').then(setAppointments).catch(() => {
      const demo = JSON.parse(localStorage.getItem('medicare-demo-appointments') || '[]');
      setAppointments(demo.length ? demo : seedAppointments);
    });
  }, []);
  const years = useMemo(() => ['All', ...new Set(appointments.map((item) => item.date?.slice(0, 4)).filter(Boolean))].sort((a, b) => b.localeCompare(a)), [appointments]);
  const filtered = appointments.filter((item) => year === 'All' || item.date?.startsWith(year));
  return (
    <div className="page-card appointments-card">
      <div className="page-title"><div><span>PATIENT RECORD</span><h1>My Appointments</h1></div><label className="year-filter">Year<select value={year} onChange={(e) => setYear(e.target.value)}>{years.map((item) => <option key={item}>{item}</option>)}</select></label></div>
      {filtered.length ? (
        <div className="appointment-grid">{filtered.map((item) => (
          <article className="appointment-card" key={item._id}>
            <div className="appointment-date"><span>{new Date(`${item.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short' })}</span><b>{item.date?.slice(-2)}</b></div>
            <div className="appointment-info"><span className={`status ${item.status?.toLowerCase()}`}>{item.status || 'Confirmed'}</span><h2>{item.doctorType}</h2><p><FiClock /> {item.time} <i /> Dr. MediCare Specialist</p>{item.comments && <small>{item.comments}</small>}</div>
            <button className="appointment-more" aria-label="Appointment options">•••</button>
          </article>
        ))}</div>
      ) : (
        <div className="empty-state"><FiCalendar /><h2>No appointments found</h2><p>Choose a specialty and schedule your first visit.</p><a className="button button-primary" href="/book">Book appointment</a></div>
      )}
    </div>
  );
}

function ServicesPage() {
  const [services, setServices] = useState([]);
  useEffect(() => {
    apiRequest('/api/services').then(setServices).catch(() => setServices([
      { name: 'Cardiology', description: 'Expert heart care, ECG and cardiac screening.', icon: 'heart' },
      { name: 'Neurology', description: 'Advanced diagnosis for nervous system conditions.', icon: 'brain' },
      { name: 'Dermatology', description: 'Complete skin, hair and nail care for every age.', icon: 'skin' },
      { name: 'Pediatrics', description: 'Compassionate medical care for infants and children.', icon: 'child' },
      { name: 'Dental Care', description: 'Preventive and restorative care for a healthy smile.', icon: 'tooth' },
      { name: 'Orthopedics', description: 'Bone, joint and sports injury treatment.', icon: 'bone' }
    ]));
  }, []);
  return (
    <div className="page-card services-page-card">
      <div className="page-title"><div><span>HOSPITAL SERVICES</span><h1>Medical Services</h1></div></div>
      <div className="service-grid service-grid-large">{services.map((service) => (
        <article className="service-card" key={service.name}><div className="service-icon"><FiActivity /></div><h3>{service.name}</h3><p>{service.description}</p><a href="/book">Book consultation →</a></article>
      ))}</div>
    </div>
  );
}

function ProtectedApp({ session, setSession }) {
  const [sidebar, setSidebar] = useState(false);
  const navigate = useNavigate();
  const logout = () => {
    localStorage.removeItem('medicare-session');
    setSession(null); navigate('/login');
  };
  return (
    <div className="app-shell">
      <Sidebar open={sidebar} onClose={() => setSidebar(false)} session={session} onLogout={logout} />
      <div className="app-content">
        <AppHeader session={session} onLogout={logout} onMenu={() => setSidebar(!sidebar)} />
        <div className="app-main">
          <Routes>
            <Route path="/dashboard" element={<Dashboard session={session} setSession={setSession} />} />
            <Route path="/book" element={<BookAppointment session={session} />} />
            <Route path="/appointments" element={<Appointments />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [session, setSession] = useState(getSession);
  const [menu, setMenu] = useState(false);
  return (
    <BrowserRouter>
      {session ? null : <PublicHeader onMenu={() => setMenu(!menu)} />}
      {menu && !session && <div className="mobile-nav"><a href="#services" onClick={() => setMenu(false)}>Services</a><a href="#doctors" onClick={() => setMenu(false)}>Doctors</a><a href="/login" onClick={() => setMenu(false)}>Sign in</a></div>}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={session ? <Navigate to="/dashboard" /> : <AuthPage mode="login" setSession={setSession} />} />
        <Route path="/signup" element={session ? <Navigate to="/dashboard" /> : <AuthPage mode="signup" setSession={setSession} />} />
        <Route path="/*" element={session ? <ProtectedApp session={session} setSession={setSession} /> : <Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
