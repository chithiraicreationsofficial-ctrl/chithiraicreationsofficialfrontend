import React, { useState, useEffect } from 'react';
import {
  FiFileText, FiCheckCircle, FiXCircle, FiClock, FiDollarSign,
  FiExternalLink, FiRefreshCw, FiEye, FiFilter
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEventId, setFilterEventId] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterSource, setFilterSource] = useState('ALL');
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Load events list for filter dropdown
  useEffect(() => {
    eventService.getAllEvents()
      .then(res => {
        if (res.data?.success && res.data.events) {
          setEvents(res.data.events);
        }
      })
      .catch(() => {});
  }, []);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const params = {
        status: filterStatus,
        paymentSource: filterSource
      };
      if (filterEventId && filterEventId !== 'ALL') {
        params.eventId = filterEventId;
      }
      const res = await eventService.getAllExpenses(params);
      if (res.data?.success) {
        setExpenses(res.data.expenses);
      }
    } catch (err) {
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [filterEventId, filterStatus, filterSource]);

  const handleApprove = async (id, status) => {
    try {
      setActionLoading(true);
      const res = await eventService.approveExpense(id, status, `Reviewed and ${status.toLowerCase()} by Super Admin`);
      if (res.data?.success) {
        toast.success(`Expense ${status.toLowerCase()} successfully`);
        fetchExpenses();
      }
    } catch (err) {
      toast.error('Failed to update expense status');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED': return <span className="ea-badge ea-badge-success"><FiCheckCircle /> Approved</span>;
      case 'PENDING': return <span className="ea-badge ea-badge-warning"><FiClock /> Pending Approval</span>;
      case 'REIMBURSEMENT_PENDING': return <span className="ea-badge ea-badge-purple">Reimb Pending</span>;
      case 'REIMBURSED': return <span className="ea-badge ea-badge-info"><FiCheckCircle /> Reimbursed</span>;
      case 'REJECTED': return <span className="ea-badge ea-badge-danger"><FiXCircle /> Rejected</span>;
      default: return <span className="ea-badge ea-badge-slate">{status}</span>;
    }
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
  const approvedTotal = expenses
    .filter((e) => ['APPROVED', 'REIMBURSED'].includes(e.status))
    .reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
  const pendingCount = expenses.filter((e) => e.status === 'PENDING').length;

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800' }}>Event Expenses & Bill Verification</h4>
          <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Two-tier expense workflow: Event Funds vs Partner Personal Advances with bill proof inspection.
          </p>
        </div>

        <button onClick={fetchExpenses} className="ea-btn ea-btn-secondary" title="Refresh">
          <FiRefreshCw /> Refresh Expenses
        </button>
      </div>

      {/* KPI Cards */}
      <div className="ea-kpi-grid">
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon rose"><FiFileText /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Expense Invoices</div>
            <div className="ea-kpi-value">{expenses.length} Records</div>
            <div className="ea-kpi-sub">Gross sum: ₹{totalExpenses.toLocaleString('en-IN')}</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon emerald"><FiCheckCircle /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Approved Official Spends</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{approvedTotal.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Debited against event budgets</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon amber"><FiClock /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Pending Sign-offs</div>
            <div className="ea-kpi-value" style={{ color: pendingCount > 0 ? '#d97706' : '#10b981' }}>
              {pendingCount} Pending
            </div>
            <div className="ea-kpi-sub">Requires Super Admin approval</div>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="ea-card" style={{ marginBottom: '18px' }}>
        <div style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          {/* Event Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b' }}>Event:</span>
            <select
              className="ea-form-control"
              style={{ padding: '6px 12px', fontSize: '0.82rem', fontWeight: '600', color: '#0f172a', background: '#f8fafc', borderColor: '#cbd5e1', borderRadius: '8px', minWidth: '180px' }}
              value={filterEventId}
              onChange={(e) => setFilterEventId(e.target.value)}
            >
              <option value="ALL">🎪 All Events</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  🎪 {ev.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filters */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b', marginRight: '4px' }}>Status:</span>
            {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                style={{
                  background: filterStatus === st ? '#0f172a' : '#f8fafc',
                  color: filterStatus === st ? '#ffffff' : '#475569',
                  border: '1px solid #cbd5e1',
                  borderRadius: '7px',
                  padding: '5px 12px',
                  fontSize: '0.78rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Payment Source Filters */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b' }}>Source:</span>
            <select
              className="ea-form-control"
              style={{ padding: '6px 10px', fontSize: '0.8rem', width: 'auto', borderRadius: '8px' }}
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
            >
              <option value="ALL">All Sources</option>
              <option value="EVENT_FUNDS">Company / Event Funds</option>
              <option value="PARTNER_PERSONAL">Partner Personal Advance</option>
            </select>
          </div>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="ea-card">
        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Expense Details</th>
                <th>Event & Cost Category</th>
                <th>Claiming Partner</th>
                <th>Amount (₹)</th>
                <th>Payment Source</th>
                <th>Date & Method</th>
                <th>Bill / Receipt</th>
                <th>Status & Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#6366f1' }} />
                  </td>
                </tr>
              ) : expenses.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No expenses found matching filter criteria.
                  </td>
                </tr>
              ) : (
                expenses.map((exp) => (
                  <tr key={exp.id}>
                    <td>
                      <strong style={{ fontSize: '0.92rem', color: '#0f172a', display: 'block' }}>{exp.expense_title}</strong>
                      {exp.description && (
                        <span style={{ fontSize: '0.74rem', color: '#64748b' }}>{exp.description}</span>
                      )}
                    </td>
                    <td>
                      <div style={{ fontSize: '0.84rem', fontWeight: '600' }}>{exp.event_name}</div>
                      <span className="ea-badge ea-badge-slate" style={{ marginTop: '2px' }}>
                        {exp.category_name || 'General'}
                      </span>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.85rem' }}>{exp.partner_name}</strong>
                      <div style={{ fontSize: '0.72rem', color: '#6366f1' }}>{exp.partner_code}</div>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>
                        ₹{parseFloat(exp.amount).toLocaleString('en-IN')}
                      </strong>
                    </td>
                    <td>
                      {exp.payment_source === 'PARTNER_PERSONAL' ? (
                        <span className="ea-badge ea-badge-warning" title="Paid personally by partner, eligible for reimbursement">
                          👤 Personal Advance
                        </span>
                      ) : (
                        <span className="ea-badge ea-badge-info" title="Direct company/event fund payment">
                          🏢 Event Fund
                        </span>
                      )}
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8rem', color: '#1e293b' }}>{exp.expense_date}</div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>{exp.payment_method}</span>
                    </td>
                    <td>
                      {exp.receipt_url ? (
                        <button
                          onClick={() => setSelectedReceipt(exp)}
                          className="ea-btn ea-btn-secondary ea-btn-sm"
                          style={{ fontSize: '0.75rem', gap: '4px' }}
                        >
                          <FiEye /> View Receipt
                        </button>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.75rem', fontStyle: 'italic' }}>No Receipt</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {getStatusBadge(exp.status)}
                        {exp.status === 'PENDING' && (
                          <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                            <button
                              onClick={() => handleApprove(exp.id, 'APPROVED')}
                              className="ea-btn ea-btn-success ea-btn-sm"
                              disabled={actionLoading}
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleApprove(exp.id, 'REJECTED')}
                              className="ea-btn-delete-sleek"
                              disabled={actionLoading}
                              style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Receipt Preview */}
      {selectedReceipt && (
        <div className="ea-modal-backdrop" onClick={() => setSelectedReceipt(null)}>
          <div className="ea-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ea-modal-header">
              <h4>Invoice / Bill Proof: {selectedReceipt.expense_title}</h4>
              <button
                onClick={() => setSelectedReceipt(null)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>
            <div className="ea-modal-body" style={{ textAlign: 'center', background: '#f8fafc' }}>
              <div style={{ marginBottom: '12px', fontSize: '0.85rem', color: '#475569' }}>
                Amount: <strong>₹{parseFloat(selectedReceipt.amount).toLocaleString('en-IN')}</strong> •
                Paid via: <strong>{selectedReceipt.payment_method}</strong> ({selectedReceipt.payment_source})
              </div>
              {selectedReceipt.receipt_url.startsWith('data:image') || selectedReceipt.receipt_url.endsWith('.png') || selectedReceipt.receipt_url.endsWith('.jpg') ? (
                <img
                  src={selectedReceipt.receipt_url}
                  alt="Bill Proof"
                  style={{ maxWidth: '100%', maxHeight: '450px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              ) : (
                <div style={{ padding: '30px', background: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <FiFileText style={{ fontSize: '3rem', color: '#6366f1', marginBottom: '8px' }} />
                  <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem' }}>Attached Receipt Document</p>
                  <a
                    href={selectedReceipt.receipt_url}
                    target="_blank"
                    rel="noreferrer"
                    className="ea-btn ea-btn-primary ea-btn-sm"
                  >
                    Open Document Link <FiExternalLink />
                  </a>
                </div>
              )}
            </div>
            <div className="ea-modal-footer">
              <button className="ea-btn ea-btn-secondary" onClick={() => setSelectedReceipt(null)}>
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
