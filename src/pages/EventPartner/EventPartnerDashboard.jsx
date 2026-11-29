import React, { useState, useEffect } from 'react';
import {
  FiCalendar, FiDollarSign, FiAward, FiUsers, FiFileText,
  FiCreditCard, FiCheckCircle, FiClock, FiRefreshCw, FiPlus
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { eventService } from '../../services/eventMgmtService';
import '../EventAdmin/EventAdmin.css';

export default function EventPartnerDashboard() {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);

  const partnerProfile = JSON.parse(localStorage.getItem('eventPartnerProfile') || '{}');

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await eventService.getPartnerDashboard(partnerProfile.id || 1);
      if (res.data?.success) {
        setDashboardData(res.data);
      }
    } catch (err) {
      console.error('Partner dashboard error:', err);
      toast.error(err.response?.data?.message || 'Failed to load partner dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
        <FiRefreshCw className="ea-spin" style={{ fontSize: '2rem', marginBottom: '12px', animation: 'spin 1s linear infinite' }} />
        <p>Loading Your Partner Dashboard...</p>
      </div>
    );
  }

  const kpis = dashboardData?.kpis || {};
  const events = dashboardData?.events || [];
  const expenses = dashboardData?.expenses || [];
  const activities = dashboardData?.recentActivities || [];

  return (
    <div>
      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)',
        color: '#ffffff',
        padding: '24px',
        borderRadius: '16px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <span style={{
            background: 'rgba(255, 255, 255, 0.2)',
            padding: '3px 10px',
            borderRadius: '20px',
            fontSize: '0.72rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            Partner Working Space • {partnerProfile.partnerCode}
          </span>
          <h4 style={{ margin: '8px 0 4px 0', fontWeight: '800', fontSize: '1.3rem' }}>
            Welcome back, {partnerProfile.name}!
          </h4>
          <p style={{ margin: 0, opacity: 0.9, fontSize: '0.86rem' }}>
            Designation: {partnerProfile.designation} • 10% Partner Equity Share
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <Link to="/eventpartners/expenses" className="ea-btn ea-btn-secondary" style={{ background: '#ffffff', color: '#064e3b' }}>
            <FiPlus /> Submit Expense
          </Link>
          <Link to="/eventpartners/events" className="ea-btn ea-btn-primary" style={{ background: '#10b981', border: 'none' }}>
            <FiCalendar /> View All Events
          </Link>
        </div>
      </div>

      {/* ========================================================
          EXACT 4 KPI CARDS (User Requirement)
          1. Total Fund Collected
          2. Total Fund Available
          3. Total Expense
          4. Total Events (Clicking navigates to all events list)
          ======================================================== */}
      <div className="ea-kpi-grid" style={{ marginBottom: '24px' }}>
        {/* 1. Total Fund Collected */}
        <div className="ea-kpi-card" style={{ borderLeft: '4px solid #10b981' }}>
          <div className="ea-kpi-icon emerald"><FiCheckCircle /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Fund Collected</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{(kpis.totalFundCollected || 0).toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Sponsor Collections + Partner Pool</div>
          </div>
        </div>

        {/* 2. Total Fund Available */}
        <div className="ea-kpi-card" style={{ borderLeft: '4px solid #3b82f6' }}>
          <div className="ea-kpi-icon blue"><FiCreditCard /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Fund Available</div>
            <div className="ea-kpi-value" style={{ color: '#2563eb' }}>
              ₹{(kpis.totalFundAvailable || 0).toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Liquid funds available after expenditures</div>
          </div>
        </div>

        {/* 3. Total Expense */}
        <div className="ea-kpi-card" style={{ borderLeft: '4px solid #ef4444' }}>
          <div className="ea-kpi-icon rose"><FiDollarSign /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Expense</div>
            <div className="ea-kpi-value" style={{ color: '#dc2626' }}>
              ₹{(kpis.totalExpense || 0).toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Total verified event expenditure</div>
          </div>
        </div>

        {/* 4. Total Events (CLICKABLE: NAVIGATES TO EVENTS LIST) */}
        <Link
          to="/eventpartners/events"
          className="ea-kpi-card"
          style={{
            borderLeft: '4px solid #059669',
            cursor: 'pointer',
            textDecoration: 'none',
            color: 'inherit',
            transition: 'all 0.2s',
            boxShadow: '0 2px 4px rgba(0,0,0,0.06)'
          }}
          title="Click to view all events list"
        >
          <div className="ea-kpi-icon emerald"><FiCalendar /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Events</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              {kpis.totalEvents || kpis.myEventsCount || 0}
            </div>
            <div className="ea-kpi-sub" style={{ color: '#059669', fontWeight: '700' }}>
              Click to view all events list →
            </div>
          </div>
        </Link>
      </div>

      {/* Two Column Layout: My Events & My Submitted Expenses */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        {/* My Events */}
        <div className="ea-card">
          <div className="ea-card-header">
            <h5>🎪 My Assigned Events</h5>
            <Link to="/eventpartners/events" className="ea-btn ea-btn-secondary ea-btn-sm">
              View All
            </Link>
          </div>
          <div className="ea-card-body" style={{ padding: '12px' }}>
            {events.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {events.map((ev) => (
                  <div key={ev.id} style={{
                    padding: '12px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div>
                      <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>{ev.name}</strong>
                      <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>
                        Date: {ev.event_date} • {ev.venue}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#059669', fontWeight: '700', marginTop: '2px' }}>
                        Budget: ₹{parseFloat(ev.estimated_budget).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <span className="ea-badge ea-badge-success">{ev.status}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#64748b', textAlign: 'center', margin: '20px 0' }}>No events assigned yet</p>
            )}
          </div>
        </div>

        {/* My Recent Expenses */}
        <div className="ea-card">
          <div className="ea-card-header">
            <h5>🧾 My Recent Expenses & Claims</h5>
            <Link to="/eventpartners/expenses" className="ea-btn ea-btn-secondary ea-btn-sm">
              + New Expense
            </Link>
          </div>
          <div className="ea-card-body" style={{ padding: '12px' }}>
            {expenses.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {expenses.slice(0, 5).map((exp) => (
                  <div key={exp.id} style={{
                    padding: '12px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div>
                      <strong style={{ fontSize: '0.88rem' }}>{exp.expense_title}</strong>
                      <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                        {exp.payment_source === 'PARTNER_PERSONAL' ? '👤 Personal Advance' : '🏢 Event Fund'} • {exp.expense_date}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <strong style={{ fontSize: '0.92rem', color: '#0f172a', display: 'block' }}>
                        ₹{parseFloat(exp.amount).toLocaleString('en-IN')}
                      </strong>
                      {exp.status === 'PENDING' ? (
                        <span className="ea-badge ea-badge-success" style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0', fontWeight: '700' }}>
                          <FiCheckCircle /> ACTIVE
                        </span>
                      ) : exp.status === 'APPROVED' ? (
                        <span className="ea-badge ea-badge-success">
                          <FiCheckCircle /> APPROVED
                        </span>
                      ) : (
                        <span className="ea-badge ea-badge-danger">
                          {exp.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#64748b', textAlign: 'center', margin: '20px 0' }}>No expenses submitted yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
