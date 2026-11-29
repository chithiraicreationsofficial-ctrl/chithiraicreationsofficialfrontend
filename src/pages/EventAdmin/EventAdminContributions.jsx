import React, { useState, useEffect } from 'react';
import {
  FiUsers, FiPlus, FiCheckCircle, FiClock, FiDollarSign,
  FiFileText, FiRefreshCw, FiAlertCircle, FiFilter, FiCalendar, FiExternalLink, FiTrendingUp
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminContributions() {
  const [partners, setPartners] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [proofPreview, setProofPreview] = useState('');

  // Form State: discretionary flexible contribution amount
  const [contribForm, setContribForm] = useState({
    eventId: 1,
    partnerId: 1,
    amount: '20000',
    expectedAmount: '0',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'UPI',
    transactionReference: `UPI_CONTRIB_${Date.now().toString(36).toUpperCase()}`,
    proofDocumentUrl: '',
    notes: 'Partner contribution'
  });

  const fetchContributions = async (eventId = selectedEventId) => {
    try {
      setLoading(true);
      const params = {};
      if (eventId && eventId !== 'ALL') {
        params.eventId = eventId;
      }
      const res = await eventService.getAllContributions(params);
      if (res.data?.success) {
        setPartners(res.data.partners || []);
        setTransactions(res.data.transactions || []);
      }
    } catch (err) {
      toast.error('Failed to load contributions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    eventService.getAllEvents()
      .then(res => {
        if (res.data?.success && res.data.events) {
          setEvents(res.data.events);
          if (res.data.events.length > 0) {
            setContribForm(f => ({ ...f, eventId: res.data.events[0].id }));
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchContributions(selectedEventId);
  }, [selectedEventId]);

  const handleProofFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        toast.error('File size must be under 8MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofPreview(reader.result);
        setContribForm(prev => ({ ...prev, proofDocumentUrl: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenRecordForPartner = (partner) => {
    setProofPreview('');
    setContribForm({
      eventId: selectedEventId !== 'ALL' ? Number(selectedEventId) : (events[0]?.id || 1),
      partnerId: partner.partner_id,
      amount: '20000',
      expectedAmount: '0',
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'UPI',
      transactionReference: `UPI_CONTRIB_${Date.now().toString(36).toUpperCase()}`,
      proofDocumentUrl: '',
      notes: `Discretionary contribution for ${events.find(e => e.id === Number(selectedEventId))?.name || 'Festival'}`
    });
    setShowRecordModal(true);
  };

  const handleRecordSubmit = async (e) => {
    e.preventDefault();
    if (!contribForm.amount || parseFloat(contribForm.amount) <= 0) {
      toast.error('Please enter a valid contribution amount');
      return;
    }

    try {
      setSaving(true);
      const res = await eventService.recordContribution(contribForm);
      if (res.data?.success) {
        toast.success('Partner contribution recorded & verified successfully!');
        setShowRecordModal(false);
        fetchContributions(selectedEventId);
      }
    } catch (err) {
      toast.error('Failed to record contribution');
    } finally {
      setSaving(false);
    }
  };

  const totalPaid = partners.reduce((sum, p) => sum + (p.totalPaid || 0), 0);
  const activeContributorsCount = partners.filter((p) => (p.totalPaid || 0) > 0).length;
  const selectedEventObj = events.find(e => String(e.id) === String(selectedEventId));

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800', fontSize: '1.4rem', color: '#0f172a' }}>
            👥 Partner Contributions & Equity Pool
          </h4>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.88rem' }}>
            Flexible discretionary partner equity and working capital pool tracking (partners can contribute any flexible amount).
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => fetchContributions(selectedEventId)} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw />
          </button>
          <button onClick={() => setShowRecordModal(true)} className="ea-btn ea-btn-primary">
            <FiPlus /> Record Partner Contribution
          </button>
        </div>
      </div>

      {/* KPI Cards: Flexible without rigid 10k quotas */}
      <div className="ea-kpi-grid" style={{ marginBottom: '20px' }}>
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon emerald"><FiDollarSign /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Partner Capital Collected</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{totalPaid.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">
              {selectedEventObj ? `For ${selectedEventObj.name}` : 'Consolidated capital across all events'}
            </div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon purple"><FiUsers /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Contributing Partners</div>
            <div className="ea-kpi-value">{activeContributorsCount} of {partners.length}</div>
            <div className="ea-kpi-sub">Active equity partners</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon indigo"><FiTrendingUp /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Recorded Contributions</div>
            <div className="ea-kpi-value">{transactions.length} Payments</div>
            <div className="ea-kpi-sub">Verified bank & UPI deposits</div>
          </div>
        </div>
      </div>

      {/* Event Selector Bar */}
      <div className="ea-card" style={{ marginBottom: '20px' }}>
        <div style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.86rem', fontWeight: '800', color: '#0f172a' }}>
              🎯 Filter by Event:
            </span>
            <select
              className="ea-form-control"
              style={{
                minWidth: '220px',
                padding: '7px 12px',
                fontWeight: '600',
                fontSize: '0.86rem',
                color: '#0f172a',
                background: '#f8fafc',
                borderColor: '#cbd5e1'
              }}
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
            >
              <option value="ALL">🎪 All Events (Consolidated Capital)</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  🎪 {ev.name} ({ev.category})
                </option>
              ))}
            </select>
          </div>

          <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
            Showing contributions for: <strong>{selectedEventObj ? selectedEventObj.name : 'All Events'}</strong>
          </div>
        </div>
      </div>

      {/* Section 1: Partner Contributions Ledger (Payment Transactions) */}
      <div className="ea-card" style={{ marginBottom: '24px' }}>
        <div className="ea-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h5 style={{ margin: 0, fontWeight: '800' }}>📜 Partner Contributions Transaction Ledger</h5>
          <span className="ea-badge ea-badge-success" style={{ fontWeight: '700' }}>
            {transactions.length} Verified Entries
          </span>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Partner</th>
                <th>Target Event</th>
                <th>Amount Contributed (₹)</th>
                <th>Payment Method</th>
                <th>Payment Date</th>
                <th>Transaction Reference</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Proof / Receipt</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#6366f1' }} />
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No contribution transactions recorded for this selection. Click "+ Record Partner Contribution" above!
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>
                      <strong style={{ fontSize: '0.92rem', color: '#0f172a', display: 'block' }}>{tx.partner_name}</strong>
                      <span className="ea-badge ea-badge-slate" style={{ marginTop: '2px' }}>{tx.partner_code}</span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#0f172a' }}>🎪 {tx.event_name}</div>
                      <span style={{ fontSize: '0.74rem', color: '#64748b' }}>{tx.event_category}</span>
                    </td>
                    <td>
                      <strong style={{ color: '#059669', fontSize: '1rem', fontWeight: '800' }}>
                        ₹{parseFloat(tx.amount).toLocaleString('en-IN')}
                      </strong>
                    </td>
                    <td>
                      <span className="ea-badge ea-badge-info">{tx.payment_method}</span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.82rem', color: '#1e293b' }}>{tx.payment_date}</div>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#64748b' }}>
                        {tx.transaction_reference}
                      </span>
                    </td>
                    <td>
                      <span className="ea-badge ea-badge-success" style={{ fontWeight: '700' }}>
                        <FiCheckCircle /> {tx.status || 'VERIFIED'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      {tx.proof_document_url ? (
                        <a
                          href={tx.proof_document_url}
                          target="_blank"
                          rel="noreferrer"
                          className="ea-btn ea-btn-secondary ea-btn-sm"
                          style={{ fontSize: '0.74rem' }}
                        >
                          <FiExternalLink /> View Receipt
                        </a>
                      ) : (
                        <span style={{ fontSize: '0.74rem', color: '#94a3b8', fontStyle: 'italic' }}>Direct Deposit</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 2: Partners Total Capital Contribution Summary (Flexible: no 10k quota) */}
      <div className="ea-card">
        <div className="ea-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h5 style={{ margin: 0, fontWeight: '800' }}>👥 10 Partners Equity & Total Contribution Summary</h5>
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
            Partners can contribute flexible discretionary amounts (larger or smaller than ₹10,000)
          </span>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Partner ID</th>
                <th>Partner Name & Designation</th>
                <th>Contact</th>
                <th>Total Contributed (₹)</th>
                <th>Payment History</th>
                <th style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {partners.map((p) => (
                <tr key={p.partner_id}>
                  <td>
                    <strong style={{ fontFamily: 'monospace', fontSize: '0.88rem', color: '#1e293b' }}>
                      {p.partner_code}
                    </strong>
                  </td>
                  <td>
                    <strong style={{ fontSize: '0.92rem', color: '#0f172a', display: 'block' }}>{p.name}</strong>
                    <span className="ea-badge ea-badge-slate" style={{ marginTop: '2px' }}>{p.designation}</span>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.78rem', color: '#475569' }}>{p.email}</div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{p.phone}</div>
                  </td>
                  <td>
                    <strong style={{ color: '#059669', fontSize: '1rem', fontWeight: '800' }}>
                      ₹{(p.totalPaid || 0).toLocaleString('en-IN')}
                    </strong>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.74rem', color: '#475569', maxHeight: '55px', overflowY: 'auto' }}>
                      {p.contributions && p.contributions.length > 0 ? (
                        p.contributions.map((c, i) => (
                          <div key={i} style={{ marginBottom: '2px', whiteSpace: 'nowrap' }}>
                            ₹{parseFloat(c.amount).toLocaleString('en-IN')} ({c.payment_method}) • {c.payment_date}
                          </div>
                        ))
                      ) : (
                        <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>No contributions yet</span>
                      )}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => handleOpenRecordForPartner(p)}
                      className="ea-btn ea-btn-secondary ea-btn-sm"
                      style={{ fontSize: '0.75rem', padding: '5px 12px', fontWeight: '700' }}
                    >
                      <FiPlus /> Add Contribution
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Record Partner Contribution (Flexible Amount) */}
      {showRecordModal && (
        <div className="ea-modal-backdrop" onClick={() => setShowRecordModal(false)}>
          <div className="ea-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="ea-modal-header">
              <h4 style={{ margin: 0 }}>Record Partner Capital Contribution</h4>
              <button
                onClick={() => setShowRecordModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleRecordSubmit}>
              <div className="ea-modal-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                  <div className="ea-form-group">
                    <label className="ea-form-label">🎯 Target Event *</label>
                    <select
                      className="ea-form-control"
                      value={contribForm.eventId}
                      onChange={(e) => setContribForm({ ...contribForm, eventId: Number(e.target.value) })}
                    >
                      {events.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          🎪 {ev.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Select Partner *</label>
                    <select
                      className="ea-form-control"
                      value={contribForm.partnerId}
                      onChange={(e) => setContribForm({ ...contribForm, partnerId: Number(e.target.value) })}
                    >
                      {partners.map((p) => (
                        <option key={p.partner_id} value={p.partner_id}>
                          {p.name} ({p.partner_code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Amount input: Flexible (can be > 10k or < 10k) */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Contribution Amount (₹) *</label>
                    <input
                      type="number"
                      className="ea-form-control"
                      placeholder="e.g. 20000 / 50000 / 10000"
                      value={contribForm.amount}
                      onChange={(e) => setContribForm({ ...contribForm, amount: e.target.value })}
                      required
                    />
                    <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px', display: 'block' }}>
                      Flexible amount chosen by partner
                    </span>
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Payment Date</label>
                    <input
                      type="date"
                      className="ea-form-control"
                      value={contribForm.paymentDate}
                      onChange={(e) => setContribForm({ ...contribForm, paymentDate: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Payment Method</label>
                    <select
                      className="ea-form-control"
                      value={contribForm.paymentMethod}
                      onChange={(e) => setContribForm({ ...contribForm, paymentMethod: e.target.value })}
                    >
                      <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                      <option value="Bank Transfer">Bank Transfer (NEFT / IMPS)</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Cash">Cash</option>
                    </select>
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Reference Number #</label>
                    <input
                      type="text"
                      className="ea-form-control"
                      placeholder="e.g. UPI Ref / Cheque No"
                      value={contribForm.transactionReference}
                      onChange={(e) => setContribForm({ ...contribForm, transactionReference: e.target.value })}
                    />
                  </div>
                </div>

                <div className="ea-form-group">
                  <label className="ea-form-label">Payment Proof Document / Screenshot (Optional)</label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="ea-form-control"
                    onChange={handleProofFileUpload}
                  />
                  {proofPreview && (
                    <div style={{ marginTop: '8px', fontSize: '0.78rem', color: '#059669', fontWeight: '700' }}>
                      ✓ Receipt proof attached
                    </div>
                  )}
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowRecordModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Recording...' : 'Record Partner Contribution'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
