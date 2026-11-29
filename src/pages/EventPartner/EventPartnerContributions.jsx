import React, { useState, useEffect } from 'react';
import {
  FiUsers, FiPlus, FiCheckCircle, FiClock, FiDollarSign,
  FiRefreshCw, FiFileText, FiCalendar, FiFilter, FiExternalLink, FiTrendingUp
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import '../EventAdmin/EventAdmin.css';

export default function EventPartnerContributions() {
  const [partnerData, setPartnerData] = useState(null);
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [showPayModal, setShowPayModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const partnerProfile = JSON.parse(localStorage.getItem('eventPartnerProfile') || '{}');

  const [form, setForm] = useState({
    eventId: 1,
    amount: '20000',
    expectedAmount: '0',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'UPI',
    transactionReference: `UPI_PARTNER_${Date.now().toString(36).toUpperCase()}`,
    proofDocumentUrl: '',
    notes: 'Personal Partner Contribution'
  });
  const [proofPreview, setProofPreview] = useState('');

  const fetchContributions = async (eventId = selectedEventId) => {
    try {
      setLoading(true);
      const params = {};
      if (eventId && eventId !== 'ALL') {
        params.eventId = eventId;
      }
      const res = await eventService.getAllContributions(params);
      if (res.data?.success) {
        const myRecord = res.data.partners.find((p) => p.partner_id === partnerProfile.id);
        setPartnerData(myRecord || res.data.partners[0]);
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
            setForm(f => ({ ...f, eventId: res.data.events[0].id }));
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
        setForm(prev => ({ ...prev, proofDocumentUrl: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenPayModal = () => {
    setProofPreview('');
    setForm({
      eventId: selectedEventId !== 'ALL' ? Number(selectedEventId) : (events[0]?.id || 1),
      amount: '20000',
      expectedAmount: '0',
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'UPI',
      transactionReference: `UPI_PARTNER_${Date.now().toString(36).toUpperCase()}`,
      proofDocumentUrl: '',
      notes: `Contribution for ${events.find(e => e.id === Number(selectedEventId))?.name || 'Festival'}`
    });
    setShowPayModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || parseFloat(form.amount) <= 0) {
      toast.error('Please enter a valid contribution amount');
      return;
    }

    try {
      setSaving(true);
      const res = await eventService.partnerRecordContribution({
        ...form,
        partnerId: partnerProfile.id
      });
      if (res.data?.success) {
        toast.success('Contribution recorded & verified!');
        setShowPayModal(false);
        fetchContributions(selectedEventId);
      }
    } catch (err) {
      toast.error('Failed to record contribution');
    } finally {
      setSaving(false);
    }
  };

  const totalPaid = partnerData?.totalPaid || 0;
  const myContributions = partnerData?.contributions || [];
  const selectedEventObj = events.find(e => String(e.id) === String(selectedEventId));

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800' }}>My Partner Capital Contribution</h4>
          <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Record and track your flexible partner equity and working capital contributions.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Event Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FiFilter style={{ color: '#64748b' }} />
            <select
              className="ea-form-control"
              style={{ width: 'auto', minWidth: '220px', fontSize: '0.85rem', fontWeight: '600' }}
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
            >
              <option value="ALL">🎪 All Events (Consolidated)</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  🎪 {ev.name} ({ev.category})
                </option>
              ))}
            </select>
          </div>

          <button onClick={() => fetchContributions(selectedEventId)} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw />
          </button>
          <button onClick={handleOpenPayModal} className="ea-btn ea-btn-primary" style={{ background: '#059669' }}>
            <FiPlus /> Record Contribution Payment
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="ea-kpi-grid" style={{ marginBottom: '20px' }}>
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon emerald"><FiDollarSign /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">My Total Capital Paid</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{totalPaid.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">
              {selectedEventObj ? `For ${selectedEventObj.name}` : 'Consolidated equity deposit'}
            </div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon indigo"><FiTrendingUp /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Recorded Deposits</div>
            <div className="ea-kpi-value">{myContributions.length} Transactions</div>
            <div className="ea-kpi-sub">Verified ledger entries</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon purple"><FiUsers /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">My Equity Share</div>
            <div className="ea-kpi-value">{partnerProfile?.sharePercentage || '10%'}</div>
            <div className="ea-kpi-sub">{partnerProfile?.designation || 'Partner'}</div>
          </div>
        </div>
      </div>

      {/* My Contribution Transactions Table */}
      <div className="ea-card">
        <div className="ea-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h5 style={{ margin: 0, fontWeight: '800' }}>📜 My Contribution Payment History</h5>
          <span className="ea-badge ea-badge-success">{partnerProfile?.partnerCode}</span>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Target Event</th>
                <th>Amount Contributed (₹)</th>
                <th>Payment Method</th>
                <th>Payment Date</th>
                <th>Transaction Reference</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Receipt Proof</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#10b981' }} />
                  </td>
                </tr>
              ) : myContributions.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No contribution payments recorded yet. Click "Record Contribution Payment" above!
                  </td>
                </tr>
              ) : (
                myContributions.map((c) => {
                  const ev = events.find(e => e.id === c.event_id);
                  return (
                    <tr key={c.id}>
                      <td>
                        <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>
                          🎪 {ev ? ev.name : `Event #${c.event_id}`}
                        </strong>
                      </td>
                      <td>
                        <strong style={{ color: '#059669', fontSize: '0.98rem', fontWeight: '800' }}>
                          ₹{parseFloat(c.amount).toLocaleString('en-IN')}
                        </strong>
                      </td>
                      <td>
                        <span className="ea-badge ea-badge-info">{c.payment_method}</span>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.82rem', color: '#1e293b' }}>{c.payment_date}</div>
                      </td>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#64748b' }}>
                          {c.transaction_reference}
                        </span>
                      </td>
                      <td>
                        <span className="ea-badge ea-badge-success" style={{ fontWeight: '700' }}>
                          <FiCheckCircle /> {c.status || 'VERIFIED'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {c.proof_document_url ? (
                          <a
                            href={c.proof_document_url}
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Record Partner Contribution */}
      {showPayModal && (
        <div className="ea-modal-backdrop" onClick={() => setShowPayModal(false)}>
          <div className="ea-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="ea-modal-header">
              <h4 style={{ margin: 0 }}>Record Contribution Payment</h4>
              <button
                onClick={() => setShowPayModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="ea-modal-body">
                <div className="ea-form-group">
                  <label className="ea-form-label">Target Event *</label>
                  <select
                    className="ea-form-control"
                    value={form.eventId}
                    onChange={(e) => setForm({ ...form, eventId: Number(e.target.value) })}
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        🎪 {ev.name} ({ev.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Contribution Amount (₹) *</label>
                    <input
                      type="number"
                      className="ea-form-control"
                      placeholder="e.g. 20000"
                      value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      required
                    />
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Payment Date</label>
                    <input
                      type="date"
                      className="ea-form-control"
                      value={form.paymentDate}
                      onChange={(e) => setForm({ ...form, paymentDate: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Payment Method</label>
                    <select
                      className="ea-form-control"
                      value={form.paymentMethod}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    >
                      <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                      <option value="Bank Transfer">Bank Transfer (NEFT / IMPS)</option>
                      <option value="Cash">Cash Deposit</option>
                    </select>
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Transaction Reference #</label>
                    <input
                      type="text"
                      className="ea-form-control"
                      placeholder="e.g. UPI Ref ID"
                      value={form.transactionReference}
                      onChange={(e) => setForm({ ...form, transactionReference: e.target.value })}
                    />
                  </div>
                </div>

                <div className="ea-form-group">
                  <label className="ea-form-label">Payment Screenshot / Receipt (Optional)</label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="ea-form-control"
                    onChange={handleProofFileUpload}
                  />
                  {proofPreview && (
                    <div style={{ marginTop: '6px', fontSize: '0.78rem', color: '#059669', fontWeight: '700' }}>
                      ✓ Proof receipt attached
                    </div>
                  )}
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
                  className="ea-btn ea-btn-primary"
                  style={{ background: '#059669' }}
                  disabled={saving}
                >
                  {saving ? 'Recording...' : 'Record Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
