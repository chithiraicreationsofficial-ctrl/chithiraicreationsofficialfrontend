import React, { useState, useEffect } from 'react';
import {
  FiCreditCard, FiCheckCircle, FiClock, FiDollarSign,
  FiSend, FiRefreshCw, FiExternalLink, FiFileText
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminReimbursements() {
  const [reimbursements, setReimbursements] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEventId, setFilterEventId] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [paying, setPaying] = useState(false);

  // Pay Form
  const [payForm, setPayForm] = useState({
    paymentReference: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Bank Transfer',
    paymentProofUrl: '',
    notes: 'Reimbursement payment released'
  });

  useEffect(() => {
    eventService.getAllEvents()
      .then(res => {
        if (res.data?.success && res.data.events) {
          setEvents(res.data.events);
        }
      })
      .catch(() => {});
  }, []);

  const fetchReimbursements = async () => {
    try {
      setLoading(true);
      const params = { status: filterStatus };
      if (filterEventId && filterEventId !== 'ALL') {
        params.eventId = filterEventId;
      }
      const res = await eventService.getAllReimbursements(params);
      if (res.data?.success) {
        setReimbursements(res.data.reimbursements);
      }
    } catch (err) {
      toast.error('Failed to load reimbursements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReimbursements();
  }, [filterEventId, filterStatus]);

  const handleOpenPayModal = (item) => {
    setSelectedRecord(item);
    setPayForm({
      paymentReference: `NEFT_REIMB_${Date.now().toString(36).toUpperCase()}`,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'Bank Transfer',
      paymentProofUrl: '',
      notes: `Reimbursement cleared to ${item.partner_name}`
    });
    setShowPayModal(true);
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    if (!payForm.paymentReference) {
      toast.error('Payment reference is required');
      return;
    }

    try {
      setPaying(true);
      const res = await eventService.payReimbursement({
        reimbursementId: selectedRecord.id,
        paymentReference: payForm.paymentReference,
        paymentDate: payForm.paymentDate,
        paymentMethod: payForm.paymentMethod,
        paymentProofUrl: payForm.paymentProofUrl,
        notes: payForm.notes
      });

      if (res.data?.success) {
        toast.success('Reimbursement paid & posted to financial ledger!');
        setShowPayModal(false);
        fetchReimbursements();
      }
    } catch (err) {
      toast.error('Failed to process reimbursement payment');
    } finally {
      setPaying(false);
    }
  };

  const totalRequested = reimbursements.reduce((sum, r) => sum + parseFloat(r.amount_requested || 0), 0);
  const totalPaid = reimbursements
    .filter((r) => r.status === 'PAID')
    .reduce((sum, r) => sum + parseFloat(r.amount_paid || 0), 0);
  const totalPending = reimbursements
    .filter((r) => r.status === 'PENDING')
    .reduce((sum, r) => sum + parseFloat(r.amount_requested || 0), 0);

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800' }}>Partner Reimbursement Processing</h4>
          <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Recoverable personal expense settlement. Automatically booked into company accounts upon payment release.
          </p>
        </div>

        <button onClick={fetchReimbursements} className="ea-btn ea-btn-secondary" title="Refresh">
          <FiRefreshCw /> Refresh List
        </button>
      </div>

      {/* KPI Cards */}
      <div className="ea-kpi-grid">
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon indigo"><FiCreditCard /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Personal Advances</div>
            <div className="ea-kpi-value">₹{totalRequested.toLocaleString('en-IN')}</div>
            <div className="ea-kpi-sub">Approved out-of-pocket claims</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon emerald"><FiCheckCircle /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Reimbursements Disbursed</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{totalPaid.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Cleared from company funds</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon amber"><FiClock /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Pending Claim Balance</div>
            <div className="ea-kpi-value" style={{ color: totalPending > 0 ? '#d97706' : '#10b981' }}>
              ₹{totalPending.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Awaiting settlement release</div>
          </div>
        </div>
      </div>

      {/* Reimbursements Table */}
      <div className="ea-card">
        <div className="ea-card-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <h5>💳 Partner Expense Advances & Settlements</h5>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Event Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b' }}>Event:</span>
              <select
                className="ea-form-control"
                style={{ padding: '5px 10px', fontSize: '0.8rem', fontWeight: '600', color: '#0f172a', background: '#f8fafc', borderColor: '#cbd5e1', borderRadius: '7px' }}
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

            {/* Status Filter */}
            <div style={{ display: 'flex', gap: '4px' }}>
              {['ALL', 'PENDING', 'PAID'].map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  style={{
                    background: filterStatus === st ? '#0f172a' : '#f8fafc',
                    color: filterStatus === st ? '#ffffff' : '#475569',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    padding: '4px 10px',
                    fontSize: '0.76rem',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Partner</th>
                <th>Event & Claim Title</th>
                <th>Claim Amount</th>
                <th>Settled Amount</th>
                <th>Status</th>
                <th>Payment Reference</th>
                <th>Payment Date & Method</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#6366f1' }} />
                  </td>
                </tr>
              ) : reimbursements.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No reimbursement claims found.
                  </td>
                </tr>
              ) : (
                reimbursements.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong style={{ fontSize: '0.9rem', color: '#0f172a', display: 'block' }}>{r.partner_name}</strong>
                      <span className="ea-badge ea-badge-slate">{r.partner_code}</span>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.88rem' }}>{r.expense_title || 'Personal Advance'}</strong>
                      <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Event: {r.event_name}</div>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.95rem', color: '#ea580c' }}>
                        ₹{parseFloat(r.amount_requested).toLocaleString('en-IN')}
                      </strong>
                    </td>
                    <td style={{ color: '#059669', fontWeight: '800' }}>
                      ₹{parseFloat(r.amount_paid || 0).toLocaleString('en-IN')}
                    </td>
                    <td>
                      {r.status === 'PAID' ? (
                        <span className="ea-badge ea-badge-success"><FiCheckCircle /> Paid</span>
                      ) : (
                        <span className="ea-badge ea-badge-warning"><FiClock /> Pending</span>
                      )}
                    </td>
                    <td>
                      {r.payment_reference ? (
                        <span style={{ fontFamily: 'monospace', fontWeight: '700', fontSize: '0.82rem' }}>
                          {r.payment_reference}
                        </span>
                      ) : (
                        <span style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '0.76rem' }}>Unpaid</span>
                      )}
                    </td>
                    <td>
                      {r.payment_date ? (
                        <div style={{ fontSize: '0.78rem' }}>
                          <div>{r.payment_date}</div>
                          <span style={{ color: '#64748b' }}>{r.payment_method}</span>
                        </div>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.76rem' }}>—</span>
                      )}
                    </td>
                    <td>
                      {r.status === 'PENDING' ? (
                        <button
                          onClick={() => handleOpenPayModal(r)}
                          className="ea-btn ea-btn-success ea-btn-sm"
                        >
                          <FiSend /> Pay Claim
                        </button>
                      ) : (
                        <span className="ea-badge ea-badge-slate">Settled</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Pay Reimbursement */}
      {showPayModal && selectedRecord && (
        <div className="ea-modal-backdrop" onClick={() => setShowPayModal(false)}>
          <div className="ea-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ea-modal-header">
              <h4>Disburse Reimbursement Payment</h4>
              <button
                onClick={() => setShowPayModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handlePaySubmit}>
              <div className="ea-modal-body">
                <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Partner Beneficiary:</div>
                  <strong style={{ fontSize: '1rem', color: '#0f172a' }}>
                    {selectedRecord.partner_name} ({selectedRecord.partner_code})
                  </strong>
                  <div style={{ fontSize: '0.82rem', marginTop: '4px' }}>
                    Claim: {selectedRecord.expense_title} • Amount:{' '}
                    <strong style={{ color: '#059669', fontSize: '1rem' }}>
                      ₹{parseFloat(selectedRecord.amount_requested).toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Payment Method *</label>
                    <select
                      className="ea-form-control"
                      value={payForm.paymentMethod}
                      onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}
                    >
                      <option value="Bank Transfer">Bank Transfer (NEFT/IMPS)</option>
                      <option value="UPI">UPI</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Cash">Cash</option>
                    </select>
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Payment Date *</label>
                    <input
                      type="date"
                      className="ea-form-control"
                      value={payForm.paymentDate}
                      onChange={(e) => setPayForm({ ...payForm, paymentDate: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="ea-form-group">
                  <label className="ea-form-label">Bank Transaction Reference / UTR Number *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    value={payForm.paymentReference}
                    onChange={(e) => setPayForm({ ...payForm, paymentReference: e.target.value })}
                    placeholder="e.g. NEFT123456789"
                    required
                  />
                </div>

                <div className="ea-form-group">
                  <label className="ea-form-label">Payment Proof Document URL</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="https://... or payment receipt link"
                    value={payForm.paymentProofUrl}
                    onChange={(e) => setPayForm({ ...payForm, paymentProofUrl: e.target.value })}
                  />
                </div>

                <div className="ea-form-group">
                  <label className="ea-form-label">Notes</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    value={payForm.notes}
                    onChange={(e) => setPayForm({ ...payForm, notes: e.target.value })}
                  />
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowPayModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-success"
                  disabled={paying}
                >
                  {paying ? 'Disbursing...' : 'Confirm & Release Reimbursement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
