import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const isActive = (path) => location.pathname === path ? 'active' : '';

    return (
        <nav className="navbar">
            <Link to="/dashboard" className="navbar-brand">
                <span className="logo-icon">🚀</span>
                Recruitment Portal
            </Link>
            <div className="navbar-links">
                <Link to="/dashboard" className={isActive('/dashboard')}>Jobs</Link>
                <Link to="/applications" className={isActive('/applications')}>My Applications</Link>
                <Link to="/profile" className={isActive('/profile')}>Profile</Link>
                <button className="btn-logout" onClick={handleLogout}>Logout</button>
            </div>
        </nav>
    );
}
