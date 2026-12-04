import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  FiGrid, FiCalendar, FiDollarSign, FiAward, FiUsers,
  FiFileText, FiCreditCard, FiActivity, FiPieChart, FiBell,
  FiLogOut, FiMenu, FiX, FiShield, FiTrendingUp, FiBriefcase, FiAlertCircle
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [availableFunds, setAvailableFunds] = useState(260000);
  const [unreadCount, setUnreadCount] = useState(2);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('eventAdminToken');
    if (!token) {
      navigate('/eventadmin/login', { replace: true });
      return;
    }

    try {
      const u = JSON.parse(localStorage.getItem('eventAdminUser') || '{}');
      setAdminUser(u);
      setIsAuthenticated(true);
    } catch (e) {
      navigate('/eventadmin/login', { replace: true });
      return;
    }

    // Fetch live dashboard funds
    eventService.getAdminDashboard()
      .then(res => {
        if (res.data?.success && res.data?.kpis) {
          setAvailableFunds(res.data.kpis.totalAvailableFunds || 0);
        }
      })
      .catch((err) => {
        if (err.response?.status === 401 || err.response?.status === 403) {
          localStorage.removeItem('eventAdminToken');
          localStorage.removeItem('eventAdminUser');
          navigate('/eventadmin/login', { replace: true });
        }
      });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('eventAdminToken');
    localStorage.removeItem('eventAdminUser');
    toast.success('Logged out from Super Admin');
    navigate('/eventadmin/login', { replace: true });
  };

  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', color: '#94a3b8' }}>
        <div style={{ textAlign: 'center' }}>
          <FiShield style={{ fontSize: '2.5rem', color: '#6366f1', marginBottom: '12px' }} />
          <p style={{ margin: 0 }}>Verifying Super Admin Authorization...</p>
        </div>
      </div>
    );
  }

  const navLinks = [
    { to: '/eventadmin/dashboard', icon: <FiGrid />, label: 'Dashboard' },
    { to: '/eventadmin/welcome2027-entry', icon: <FiCreditCard />, label: '2027 Manual Entry' },
    { to: '/eventadmin/welcome2027-registrations', icon: <FiFileText />, label: '2027 Registrations' },
    { to: '/eventadmin/events', icon: <FiCalendar />, label: 'Events' },
    { to: '/eventadmin/budgets', icon: <FiDollarSign />, label: 'Budgets' },
    { to: '/eventadmin/sponsorships', icon: <FiAward />, label: 'Sponsorships' },
    { to: '/eventadmin/contributions', icon: <FiUsers />, label: 'Partner Contributions' },
    { to: '/eventadmin/expenses', icon: <FiFileText />, label: 'Expenses & Approvals' },
    { to: '/eventadmin/reimbursements', icon: <FiCreditCard />, label: 'Reimbursements' },
    { to: '/eventadmin/emergency-funds', icon: <FiAlertCircle />, label: 'Emergency Funds' },
    { to: '/eventadmin/partners', icon: <FiUsers />, label: '10 Partners' },
    { to: '/eventadmin/transactions', icon: <FiTrendingUp />, label: 'Financial Ledger' },
    { to: '/eventadmin/audit-logs', icon: <FiActivity />, label: 'Audit Logs' },
    { to: '/eventadmin/reports', icon: <FiPieChart />, label: 'Reports & Exports' },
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
      <aside className={`ea-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="ea-brand">
          <div className="ea-brand-logo">
            <FiShield />
          </div>
          <div className="ea-brand-text">
            <h5>Event Super Admin</h5>
            <span>Chithirai Creations</span>
          </div>
        </div>

        <nav className="ea-nav">
          <div className="ea-nav-section-title">Operations & Finance</div>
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

        <div className="ea-sidebar-footer">
          <div className="ea-user-card">
            <div className="ea-avatar">SA</div>
            <div className="ea-user-info">
              <strong>{adminUser?.name || 'Super Admin'}</strong>
              <span>Full Control Access</span>
            </div>
            <button
              onClick={handleLogout}
              className="ea-btn-logout"
              title="Logout"
              style={{ padding: '6px', background: 'transparent', border: 'none', color: '#94a3b8' }}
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
                {navLinks.find((l) => l.to === location.pathname)?.label || 'Super Admin Portal'}
              </h3>
            </div>
          </div>

          <div className="ea-navbar-right">
            <div className="ea-live-fund-pill">
              <span>Available Funds:</span>
              <strong>₹{availableFunds.toLocaleString('en-IN')}</strong>
            </div>

            <NavLink
              to="/eventpartners/login"
              className="ea-btn ea-btn-secondary ea-btn-sm"
              title="Switch to Partner Portal"
            >
              Switch to Partner View ➔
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
