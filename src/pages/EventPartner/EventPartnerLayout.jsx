import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  FiGrid, FiCalendar, FiDollarSign, FiAward, FiUsers,
  FiFileText, FiCreditCard, FiLogOut, FiMenu, FiX, FiCheckCircle, FiBriefcase, FiAlertCircle
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import '../EventAdmin/EventAdmin.css';

export default function EventPartnerLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [partnerProfile, setPartnerProfile] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('eventPartnerToken');
    if (!token) {
      navigate('/eventpartners/login', { replace: true });
      return;
    }

    try {
      const p = JSON.parse(localStorage.getItem('eventPartnerProfile') || '{}');
      setPartnerProfile(p);
      setIsAuthenticated(true);
    } catch (e) {
      navigate('/eventpartners/login', { replace: true });
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('eventPartnerToken');
    localStorage.removeItem('eventPartnerProfile');
    toast.success('Logged out from Partner Portal');
    navigate('/eventpartners/login', { replace: true });
  };

  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#064e3b', color: '#a7f3d0' }}>
        <div style={{ textAlign: 'center' }}>
          <FiUsers style={{ fontSize: '2.5rem', color: '#10b981', marginBottom: '12px' }} />
          <p style={{ margin: 0 }}>Verifying Partner Authorization...</p>
        </div>
      </div>
    );
  }

  const navLinks = [
    { to: '/eventpartners/dashboard', icon: <FiGrid />, label: 'My Dashboard' },
    { to: '/eventpartners/events', icon: <FiCalendar />, label: 'Company Events' },
    { to: '/eventpartners/budgets', icon: <FiDollarSign />, label: 'Event Budgets' },
    { to: '/eventpartners/sponsorships', icon: <FiAward />, label: 'Sponsorships' },
    { to: '/eventpartners/contributions', icon: <FiUsers />, label: 'My Contributions' },
    { to: '/eventpartners/expenses', icon: <FiFileText />, label: 'Submit Expenses' },
    { to: '/eventpartners/reimbursements', icon: <FiCreditCard />, label: 'My Reimbursements' },
    { to: '/eventpartners/emergency-funds', icon: <FiAlertCircle />, label: 'Emergency Funds' },
  ];

  return (
    <div className="ea-layout">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="ea-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`ea-sidebar ${sidebarOpen ? 'open' : ''}`} style={{ background: '#064e3b' }}>
        <div className="ea-brand" style={{ borderBottomColor: 'rgba(255, 255, 255, 0.1)' }}>
          <div className="ea-brand-logo" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
            <FiUsers />
          </div>
          <div className="ea-brand-text">
            <h5>Partner Portal</h5>
            <span>{partnerProfile?.partnerCode || '10 Partners'}</span>
          </div>
        </div>

        <nav className="ea-nav">
          <div className="ea-nav-section-title" style={{ color: '#6ee7b7' }}>Partner Workspace</div>
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `ea-nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="ea-sidebar-footer" style={{ borderTopColor: 'rgba(255, 255, 255, 0.1)' }}>
          <div className="ea-user-card">
            <div className="ea-avatar" style={{ background: '#10b981' }}>
              {partnerProfile?.name ? partnerProfile.name.charAt(0) : 'P'}
            </div>
            <div className="ea-user-info">
              <strong>{partnerProfile?.name || 'Partner'}</strong>
              <span style={{ color: '#a7f3d0' }}>{partnerProfile?.designation || 'Partner'}</span>
            </div>
            <button
              onClick={handleLogout}
              className="ea-btn-logout"
              title="Logout"
              style={{ padding: '6px', background: 'transparent', border: 'none', color: '#a7f3d0' }}
            >
              <FiLogOut />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="ea-main">
        {/* Top Navbar */}
        <header className="ea-navbar">
          <div className="ea-navbar-left">
            <button
              className="ea-hamburger-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title="Toggle Menu"
              aria-label="Toggle Navigation Menu"
            >
              {sidebarOpen ? <FiX /> : <FiMenu />}
            </button>
            <div className="ea-page-title">
              <h3>
                {navLinks.find((l) => l.to === location.pathname)?.label || 'Partner Portal'}
              </h3>
            </div>
          </div>

          <div className="ea-navbar-right">
            <div className="ea-live-fund-pill" style={{ background: '#eff6ff', borderColor: '#bfdbfe', color: '#1e40af' }}>
              <span>Partner:</span>
              <strong style={{ color: '#1d4ed8' }}>{partnerProfile?.name} ({partnerProfile?.partnerCode})</strong>
            </div>

            <NavLink
              to="/eventadmin/login"
              className="ea-btn ea-btn-secondary ea-btn-sm"
              title="Super Admin Portal"
            >
              Super Admin View ➔
            </NavLink>

            <button onClick={handleLogout} className="ea-btn-logout">
              <FiLogOut /> Logout
            </button>
          </div>
        </header>

        {/* Content Body */}
        <main className="ea-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
