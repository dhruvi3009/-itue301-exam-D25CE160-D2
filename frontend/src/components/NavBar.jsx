import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isStaff = role === 'doctor' || role === 'admin';
  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-link">
          <div className="brand-mark">+</div>
          <div className="brand-text">
            <span className="brand-name">MediSlot</span>
            <span className="brand-sub">Multi-Speciality Clinic</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          <Link to="/" className={isActive('/')}>
            {token ? 'Home' : 'Sign In'}
          </Link>
          {!token && (
            <Link to="/doctor-login" className={isActive('/doctor-login')}>
              Clinic / Doctor Console
            </Link>
          )}
          {token && !isStaff && (
            <>
              <Link to="/book" className={isActive('/book')}>
                Book Slot
              </Link>
              <Link to="/my-appointments" className={isActive('/my-appointments')}>
                My Appointments
              </Link>
            </>
          )}
          {token && isStaff && (
            <Link to="/doctor" className={isActive('/doctor')}>
              Doctor Panel
            </Link>
          )}
        </nav>

        {token && (
          <div className="nav-user">
            <span className="role-chip">
              {user?.name ? `${user.name} · ` : ''}
              {role === 'admin' ? 'Clinic Admin' : role}
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
