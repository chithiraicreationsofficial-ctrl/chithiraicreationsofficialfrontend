import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiCalendar, FiDollarSign, FiAward, FiUsers, FiFileText,
  FiCreditCard, FiCheckCircle, FiClock, FiAlertCircle, FiRefreshCw,
  FiTrendingUp, FiArrowRight
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await eventService.getAdminDashboard();
      if (res.data?.success) {
        setDashboardData(res.data);
      }
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleApproveExpense = async (id, status) => {
    try {
      setActionLoading(true);
      const res = await eventService.approveExpense(id, status, `Processed via Dashboard on ${new Date().toLocaleDateString()}`);
      if (res.data?.success) {
        toast.success(`Expense ${status.toLowerCase()} successfully`);
        await fetchDashboard();
      }
    } catch (err) {
      toast.error('Failed to process approval');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
        <FiRefreshCw className="ea-spin" style={{ fontSize: '2rem', marginBottom: '12px', animation: 'spin 1s linear infinite' }} />
        <p>Loading Super Admin Financial Intelligence...</p>
      </div>
    );
  }

  const kpis = dashboardData?.kpis || {};
  const charts = dashboardData?.charts || {};
  const recentTransactions = dashboardData?.recentTransactions || [];
  const recentActivities = dashboardData?.recentActivities || [];
  const pendingApprovals = dashboardData?.pendingApprovals || {};

  return (
    <div>
      {/* Top Banner Notice */}
      <div style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
        color: '#ffffff',
        padding: '20px 24px',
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
            Financial Command Center
          </span>
          <h4 style={{ margin: '8px 0 4px 0', fontWeight: '800', fontSize: '1.3rem' }}>
            Multi-Event & 10 Partners Financial Overview
          </h4>
          <p style={{ margin: 0, opacity: 0.85, fontSize: '0.86rem' }}>
            Strict single-entry financial ledger: Sponsorships + Partner Pool - Approved Event Expenses.
          </p>
        </div>
        <button
          onClick={fetchDashboard}
          className="ea-btn ea-btn-secondary"
          style={{ background: 'rgba(255, 255, 255, 0.1)', color: '#ffffff', border: '1px solid rgba(255, 255, 255, 0.3)' }}
        >
          <FiRefreshCw /> Refresh Live Metrics
        </button>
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
              ₹{(kpis.totalCollectedIncome || 0).toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Sponsor Collections + Partner Contributions</div>
          </div>
        </div>

        {/* 2. Total Fund Available */}
        <div className="ea-kpi-card" style={{ borderLeft: '4px solid #3b82f6' }}>
          <div className="ea-kpi-icon blue"><FiCreditCard /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Fund Available</div>
            <div className="ea-kpi-value" style={{ color: '#2563eb' }}>
              ₹{(kpis.totalAvailableFunds || 0).toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Liquid funds after approved expenditures</div>
          </div>
        </div>

        {/* 3. Total Expense */}
        <div className="ea-kpi-card" style={{ borderLeft: '4px solid #ef4444' }}>
          <div className="ea-kpi-icon rose"><FiDollarSign /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Expense</div>
            <div className="ea-kpi-value" style={{ color: '#dc2626' }}>
              ₹{(kpis.totalApprovedExpenses || 0).toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Total verified event expenditure</div>
          </div>
        </div>

        {/* 4. Total Events (CLICKABLE: NAVIGATES TO ALL EVENTS LIST) */}
        <div
          className="ea-kpi-card"
          onClick={() => navigate('/eventadmin/events')}
          style={{
            borderLeft: '4px solid #6366f1',
            cursor: 'pointer',
            transition: 'all 0.2s',
            boxShadow: '0 2px 4px rgba(0,0,0,0.06)'
          }}
          title="Click to view all events list"
        >
          <div className="ea-kpi-icon indigo"><FiCalendar /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Events</div>
            <div className="ea-kpi-value" style={{ color: '#4f46e5' }}>
              {kpis.totalEvents || 0}
            </div>
            <div className="ea-kpi-sub" style={{ color: '#4f46e5', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
              Click to view all events list <FiArrowRight />
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================
          CHARTS & VISUAL ANALYTICS
          ======================================================== */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        {/* Income vs Expense by Event */}
        <div className="ea-card">
          <div className="ea-card-header">
            <h5>📊 Income vs Expense by Event</h5>
            <span className="ea-badge ea-badge-info">Audited Ledger</span>
          </div>
          <div className="ea-card-body">
            {charts.incomeVsExpense && charts.incomeVsExpense.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {charts.incomeVsExpense.map((item, idx) => {
                  const maxVal = Math.max(item.budget, item.income, item.expense, 1);
                  const incomePct = (item.income / maxVal) * 100;
                  const expensePct = (item.expense / maxVal) * 100;
                  const budgetPct = (item.budget / maxVal) * 100;

                  return (
                    <div key={idx} style={{ paddingBottom: '14px', borderBottom: '1px solid #f1f5f9' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>{item.event}</strong>
                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          Budget: ₹{item.budget.toLocaleString('en-IN')}
                        </span>
                      </div>
                      {/* Bar 1: Income */}
                      <div style={{ marginBottom: '4px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: '#059669', marginBottom: '2px' }}>
                          <span>Total Income Collected</span>
                          <strong>₹{item.income.toLocaleString('en-IN')}</strong>
                        </div>
                        <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min(100, incomePct)}%`, height: '100%', background: '#10b981', borderRadius: '4px' }} />
                        </div>
                      </div>
                      {/* Bar 2: Expense */}
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: '#dc2626', marginBottom: '2px' }}>
                          <span>Actual Expenses Approved</span>
                          <strong>₹{item.expense.toLocaleString('en-IN')}</strong>
                        </div>
                        <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min(100, expensePct)}%`, height: '100%', background: '#ef4444', borderRadius: '4px' }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: '#64748b', textAlign: 'center', margin: '20px 0' }}>No event data available</p>
            )}
          </div>
        </div>

        {/* Budget Categories Utilization */}
        <div className="ea-card">
          <div className="ea-card-header">
            <h5>🎯 Budget Categories Utilization</h5>
            <span className="ea-badge ea-badge-purple">Live Spending</span>
          </div>
          <div className="ea-card-body">
            {charts.budgetCategories && charts.budgetCategories.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {charts.budgetCategories.map((cat, idx) => {
                  const alloc = parseFloat(cat.allocated || 0);
                  const spent = parseFloat(cat.spent || 0);
                  const pct = alloc > 0 ? Math.round((spent / alloc) * 100) : 0;
                  const isOver = spent > alloc;

                  return (
                    <div key={idx}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '4px' }}>
                        <span style={{ fontWeight: '600', color: '#1e293b' }}>{cat.category_name}</span>
                        <span>
                          <strong style={{ color: isOver ? '#ef4444' : '#0f172a' }}>
                            ₹{spent.toLocaleString('en-IN')}
                          </strong>
                          {' / '}
                          <span style={{ color: '#64748b' }}>₹{alloc.toLocaleString('en-IN')}</span>
                          <span style={{ marginLeft: '8px', fontWeight: '700', color: isOver ? '#ef4444' : '#4f46e5' }}>
                            ({pct}%)
                          </span>
                        </span>
                      </div>
                      <div style={{ height: '7px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{
                          width: `${Math.min(100, pct)}%`,
                          height: '100%',
                          background: isOver ? '#ef4444' : pct > 80 ? '#f59e0b' : '#4f46e5',
                          borderRadius: '4px'
                        }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: '#64748b', textAlign: 'center', margin: '20px 0' }}>No budget category data available</p>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================
          PENDING APPROVALS & RECENT ACTIVITIES
          ======================================================== */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px' }}>
        {/* Pending Expenses for Approval */}
        <div className="ea-card">
          <div className="ea-card-header">
            <h5>⏳ Pending Expense Approvals</h5>
            <span className="ea-badge ea-badge-warning">
              {pendingApprovals.expenses?.length || 0} Pending
            </span>
          </div>
          <div className="ea-card-body" style={{ padding: '12px' }}>
            {pendingApprovals.expenses && pendingApprovals.expenses.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {pendingApprovals.expenses.map((exp) => (
                  <div key={exp.id} style={{
                    padding: '12px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px'
                  }}>
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.88rem' }}>{exp.expense_title}</strong>
                      <span style={{ fontSize: '0.76rem', color: '#64748b' }}>
                        Submitted by: {exp.partner_name} • {exp.payment_source === 'PARTNER_PERSONAL' ? '👤 Personal Advance' : '🏢 Event Fund'}
                      </span>
                      <div style={{ fontSize: '0.95rem', fontWeight: '800', color: '#ea580c', marginTop: '2px' }}>
                        ₹{parseFloat(exp.amount).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={() => handleApproveExpense(exp.id, 'APPROVED')}
                        className="ea-btn ea-btn-success ea-btn-sm"
                        disabled={actionLoading}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleApproveExpense(exp.id, 'REJECTED')}
                        className="ea-btn ea-btn-secondary ea-btn-sm"
                        disabled={actionLoading}
                        style={{ color: '#dc2626' }}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '24px 10px', color: '#64748b' }}>
                <FiCheckCircle style={{ color: '#10b981', fontSize: '1.8rem', marginBottom: '6px' }} />
                <p style={{ margin: 0, fontSize: '0.85rem' }}>All submitted expenses are reviewed!</p>
              </div>
            )}
          </div>
        </div>

        {/* Live Partner Activity Audit Stream */}
        <div className="ea-card">
          <div className="ea-card-header">
            <h5>🛡️ Live Partner Activity Audit Stream</h5>
            <span className="ea-badge ea-badge-slate">Append-Only Logs</span>
          </div>
          <div className="ea-card-body" style={{ padding: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentActivities.map((act) => (
                <div key={act.id} style={{
                  padding: '10px 12px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '0.82rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                    <strong>{act.user_name} ({act.user_role})</strong>
                    <span style={{ color: '#94a3b8', fontSize: '0.74rem' }}>{new Date(act.created_at).toLocaleTimeString()}</span>
                  </div>
                  <div style={{ color: '#334155' }}>{act.description}</div>
                  <div style={{ fontSize: '0.72rem', color: '#6366f1', marginTop: '2px', fontWeight: '700' }}>
                    Action: {act.action_type}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
