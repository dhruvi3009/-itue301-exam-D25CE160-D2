import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import BookAppointmentPage from './pages/BookAppointmentPage';
import DoctorLoginPage from './pages/DoctorLoginPage';
import LoginPage from './pages/LoginPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <NavBar />
          <main className="main-container">
            <Routes>
              <Route path="/" element={<LoginPage />} />
              <Route path="/doctor-login" element={<DoctorLoginPage />} />
              <Route
                path="/book"
                element={
                  <ProtectedRoute>
                    <BookAppointmentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-appointments"
                element={
                  <ProtectedRoute>
                    <MyAppointmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor"
                element={
                  <ProtectedRoute requiredRole={['doctor', 'admin']}>
                    <Suspense fallback={<div className="card loader-box">Loading doctor tools…</div>}>
                      <DoctorPanel />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <footer className="site-footer">
            <div className="footer-inner">
              <div>
                <div className="brand-name" style={{ marginBottom: '0.45rem' }}>
                  + MediSlot Clinic
                </div>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Multi-speciality appointment scheduling, live visit tracking, and cached doctor
                  availability.
                </p>
              </div>
              <div>
                <div className="footer-title">Navigation</div>
                <ul className="footer-list">
                  <li>
                    <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>
                      Home &amp; Portal
                    </Link>
                  </li>
                  <li>
                    <Link to="/book" style={{ color: 'inherit', textDecoration: 'none' }}>
                      Book Appointment
                    </Link>
                  </li>
                  <li>
                    <Link to="/my-appointments" style={{ color: 'inherit', textDecoration: 'none' }}>
                      My Appointments
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <div className="footer-title">Specialities</div>
                <ul className="footer-list">
                  <li>Cardiology</li>
                  <li>General Medicine</li>
                  <li>Orthopedics &amp; Dermatology</li>
                </ul>
              </div>
              <div>
                <div className="footer-title">Clinic Hours</div>
                <ul className="footer-list mono">
                  <li>09:00 – 12:30 Daily</li>
                  <li>30-Min Locked Slots</li>
                  <li>20% Video Discount</li>
                </ul>
              </div>
            </div>
            <div className="footer-bottom">
              <span>MediSlot Multi-Speciality Clinic · ITUE301 Set B</span>
              <span>Powered by React, Express &amp; MongoDB</span>
            </div>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
