import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Primary">
        <Link className="brand" to={token ? '/my-parcels' : '/'}>
          SwiftParcel
        </Link>

        <ul className="nav-links">
          {!token ? (
            <li>
              <Link
                className="nav-link"
                to="/"
                aria-current={location.pathname === '/' ? 'page' : undefined}
              >
                Login
              </Link>
            </li>
          ) : (
            <>
              <li>
                <Link
                  className="nav-link"
                  to="/book"
                  aria-current={location.pathname === '/book' ? 'page' : undefined}
                >
                  Book Parcel
                </Link>
              </li>
              <li>
                <Link
                  className="nav-link"
                  to="/my-parcels"
                  aria-current={location.pathname === '/my-parcels' ? 'page' : undefined}
                >
                  My Parcels
                </Link>
              </li>
              {role === 'agent' && (
                <li>
                  <Link
                    className="nav-link"
                    to="/agent"
                    aria-current={location.pathname === '/agent' ? 'page' : undefined}
                  >
                    Agent Panel
                  </Link>
                </li>
              )}
              {customer?.name && <li className="nav-user">Hi, {customer.name}</li>}
              <li>
                <button type="button" className="btn btn-logout" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}
