import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Layout = () => {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="brand-kicker">Luxury and Comfort</p>
          <h1 className="brand-title">Hotel Management</h1>
        </div>
        <nav className="nav-menu">
          <Link to="/">Home</Link>
          <Link to="/rooms">Rooms</Link>
          <Link to="/booking">Booking</Link>
          {isAdmin && <Link to="/admin">Admin</Link>}
          {!isAuthenticated ? <Link to="/auth">Login/Register</Link> : <button onClick={logout}>Logout</button>}
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div>
          <h4>Hotel Management</h4>
          <p>Comfort, luxury, and easy booking for every guest.</p>
        </div>
        <div>
          <p>Email: reservations@hotelmanagement.com</p>
          <p>Phone: +251 900 000 000</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
