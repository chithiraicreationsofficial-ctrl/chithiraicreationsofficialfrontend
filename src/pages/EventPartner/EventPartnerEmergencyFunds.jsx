import React, { useState, useEffect } from 'react';
import {
  FiAlertCircle, FiDollarSign, FiCheckCircle, FiClock,
  FiXCircle, FiRefreshCw, FiPlus, FiSend, FiFileText,
  FiCheck, FiCalendar, FiCreditCard
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import '../EventAdmin/EventAdmin.css';

export default function EventPartnerEmergencyFunds() {
  const [requests, setRequests] = useState([]);
  const [events, setEvents] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const partnerProfile = JSON.parse(localStorage.getItem('eventPartnerProfile') || '{}');

  const [requestForm, setRequestForm] = useState({
    eventId: '',
    amountRequested: '',
    purpose: '',
    urgencyReason: '',
    requiredByDate: new Date().toISOString().split('T')[0],
    bankDetails: ''
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [emgRes, eventsRes] = await Promise.all([
        eventService.getPartnerEmergencyFunds({ partnerId: partnerProfile.id }),
        eventService.getAllEvents()
      ]);

      if (emgRes.data?.success) {
        setRequests(emgRes.data.requests);
        setSummary(emgRes.data.summary || {});
      }

      if (eventsRes.data?.success && eventsRes.data.events) {
        setEvents(eventsRes.data.events);
        if (eventsRes.data.events.length > 0 && !requestForm.eventId) {
          setRequestForm(prev => ({ ...prev, eventId: eventsRes.data.events[0].id }));
        }
      }
    } catch (err) {
      toast.error('Failed to load emergency funds data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    const amt = parseFloat(requestForm.amountRequested);
    if (!amt || amt <= 0 || !requestForm.purpose.trim()) {
      return toast.error('Please enter a valid amount and state the emergency purpose');
    }

    try {
      setSubmitting(true);
      const res = await eventService.partnerRequestEmergencyFund({
        partnerId: partnerProfile.id || 1,
        ...requestForm,
        amountRequested: amt
      });

      if (res.data?.success) {
        toast.success(res.data.message || 'Emergency fund request submitted to Account Manager!');
        setShowRequestModal(false);
        setRequestForm({
          eventId: events[0]?.id || '',
          amountRequested: '',
          purpose: '',
          urgencyReason: '',
          requiredByDate: new Date().toISOString().split('T')[0],
          bankDetails: ''
        });
        loadData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="ea-badge ea-badge-warning"><FiClock /> Awaiting Account Manager</span>;
      case 'DISBURSED':
        return <span className="ea-badge ea-badge-success"><FiCheckCircle /> Money Disbursed</span>;
      case 'SETTLED':
        return <span className="ea-badge ea-badge-indigo"><FiCheck /> Settled</span>;
      case 'REJECTED':
        return <span className="ea-badge ea-badge-danger"><FiXCircle /> Declined</span>;
      default:
        return <span className="ea-badge ea-badge-slate">{status}</span>;
    }
  };

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🚨 Emergency Funds & Operational Advances
          </h4>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Request emergency cash advances directly from the company account manager for urgent event operations.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button onClick={loadData} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw className={loading ? 'ea-spin' : ''} /> Refresh
          </button>
          <button
            onClick={() => setShowRequestModal(true)}
            className="ea-btn ea-btn-primary"
          >
            <FiPlus /> Request Emergency Fund
          </button>
        </div>
      </div>

      {/* Explanatory Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
          border: '1px solid #bbf7d0',
          borderRadius: '12px',
          padding: '16px 20px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px'
        }}
      >
        <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#059669', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', flexShrink: 0 }}>
          <FiDollarSign />
        </div>
        <div>
          <strong style={{ fontSize: '0.92rem', color: '#065f46', display: 'block' }}>
            How Emergency Funds Work
          </strong>
          <p style={{ margin: '3px 0 0 0', fontSize: '0.82rem', color: '#047857', lineHeight: 1.5 }}>
            If you need urgent cash for vendor deposits, sound rigging, or unexpected venue requirements, request an emergency advance.
            The <strong>Account Manager</strong> reviews company available funds and disburses the money directly to your account.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="ea-kpi-grid" style={{ marginBottom: '22px' }}>
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon icon-emerald"><FiCheckCircle /></div>
          <div>
            <div className="ea-kpi-title">TOTAL DISBURSED TO ME</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{(summary.totalDisbursed || 0).toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-subtext">Provided by Account Manager</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon icon-amber"><FiClock /></div>
          <div>
            <div className="ea-kpi-title">PENDING REQUESTS</div>
            <div className="ea-kpi-value" style={{ color: summary.pendingCount > 0 ? '#d97706' : '#64748b' }}>
              ₹{(summary.totalPending || 0).toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-subtext">
              {summary.pendingCount || 0} request(s) awaiting review
            </div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon icon-indigo"><FiSend /></div>
          <div>
            <div className="ea-kpi-title">TOTAL REQUESTS FILED</div>
            <div className="ea-kpi-value">{summary.totalRequests || 0}</div>
            <div className="ea-kpi-subtext">Emergency applications</div>
          </div>
        </div>
      </div>

      {/* Requests Register Table */}
      <div className="ea-card">
        <div className="ea-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h5 style={{ margin: 0, fontWeight: '700' }}>
            📜 My Emergency Fund Requests ({requests.length})
          </h5>
          <span className="ea-badge ea-badge-slate">{partnerProfile.partnerCode}</span>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>CODE</th>
                <th>EVENT</th>
                <th>PURPOSE & URGENCY</th>
                <th>REQUESTED (₹)</th>
                <th>DISBURSED (₹)</th>
                <th>STATUS</th>
                <th>DISBURSEMENT DETAILS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#059669' }} />
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No emergency fund requests filed. Click "+ Request Emergency Fund" above if you need cash assistance!
                  </td>
                </tr>
              ) : (
                requests.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong style={{ fontFamily: 'monospace', fontSize: '0.88rem', color: '#0f172a' }}>
                        {r.request_code}
                      </strong>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#1e293b' }}>
                        {r.event_name ? `🎪 ${r.event_name}` : '🌐 General Festival Operations'}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.88rem', color: '#0f172a', fontWeight: '600' }}>
                        {r.purpose}
                      </div>
                      {r.urgency_reason && (
                        <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '2px' }}>
                          Reason: {r.urgency_reason}
                        </div>
                      )}
                      {r.required_by_date && (
                        <div style={{ fontSize: '0.72rem', color: '#e11d48', fontWeight: '700', marginTop: '2px' }}>
                          Required by: {r.required_by_date}
                        </div>
                      )}
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>
                        ₹{parseFloat(r.amount_requested).toLocaleString('en-IN')}
                      </strong>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.96rem', color: r.amount_disbursed > 0 ? '#059669' : '#64748b' }}>
                        ₹{parseFloat(r.amount_disbursed || 0).toLocaleString('en-IN')}
                      </strong>
                    </td>
                    <td>{getStatusBadge(r.status)}</td>
                    <td>
                      {r.status === 'DISBURSED' || r.status === 'SETTLED' ? (
                        <div>
                          <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#047857', display: 'block' }}>
                            Provided by {r.disbursed_by_role}
                          </span>
                          <span style={{ fontSize: '0.74rem', color: '#475569' }}>
                            Method: {r.payment_method}
                          </span>
                          {r.transaction_ref && (
                            <div style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'monospace' }}>
                              Ref: {r.transaction_ref}
                            </div>
                          )}
                          {r.settled_notes && (
                            <div style={{ fontSize: '0.72rem', color: '#059669', fontStyle: 'italic', marginTop: '2px' }}>
                              Note: {r.settled_notes}
                            </div>
                          )}
                        </div>
                      ) : r.status === 'REJECTED' ? (
                        <span style={{ fontSize: '0.75rem', color: '#e11d48' }}>
                          Declined: {r.rejection_reason || 'Policy restriction'}
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic' }}>
                          Awaiting Account Manager review
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: REQUEST EMERGENCY FUND */}
      {showRequestModal && (
        <div className="ea-modal-backdrop" onClick={() => !submitting && setShowRequestModal(false)}>
          <div className="ea-modal" style={{ maxWidth: '560px' }} onClick={e => e.stopPropagation()}>
            <div className="ea-modal-header">
              <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                🚨 Request Emergency Cash Advance
              </h4>
              <button
                className="ea-modal-close"
                onClick={() => !submitting && setShowRequestModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRequestSubmit}>
              <div className="ea-modal-body">
                <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px', fontSize: '0.82rem', color: '#475569' }}>
                  Applicant: <strong>{partnerProfile.name}</strong> ({partnerProfile.partnerCode} - {partnerProfile.designation})
                </div>

                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label>Amount Needed (₹) *</label>
                    <input
                      type="number"
                      className="ea-form-control"
                      placeholder="e.g. 50000"
                      value={requestForm.amountRequested}
                      onChange={e => setRequestForm({ ...requestForm, amountRequested: e.target.value })}
                      required
                    />
                  </div>
                  <div className="ea-form-group">
                    <label>Required By Date *</label>
                    <input
                      type="date"
                      className="ea-form-control"
                      value={requestForm.requiredByDate}
                      onChange={e => setRequestForm({ ...requestForm, requiredByDate: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="ea-form-group">
                  <label>Target Event (Optional)</label>
                  <select
                    className="ea-form-control"
                    value={requestForm.eventId}
                    onChange={e => setRequestForm({ ...requestForm, eventId: e.target.value })}
                  >
                    <option value="">🌐 General Festival Operations</option>
                    {events.map(ev => (
                      <option key={ev.id} value={ev.id}>
                        🎪 {ev.name} ({ev.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ea-form-group">
                  <label>Purpose / What is this emergency fund for? *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. Urgent vendor advance for sound and light truss delivery"
                    value={requestForm.purpose}
                    onChange={e => setRequestForm({ ...requestForm, purpose: e.target.value })}
                    required
                  />
                </div>

                <div className="ea-form-group">
                  <label>Reason for Urgency</label>
                  <textarea
                    className="ea-form-control"
                    rows="2"
                    placeholder="e.g. Vendor requires immediate token payment before unloading equipment at the venue."
                    value={requestForm.urgencyReason}
                    onChange={e => setRequestForm({ ...requestForm, urgencyReason: e.target.value })}
                  />
                </div>

                <div className="ea-form-group">
                  <label>Receiving Bank / UPI Details *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. UPI ID (partner@okhdfcbank) or HDFC Bank A/C: 50100..."
                    value={requestForm.bankDetails}
                    onChange={e => setRequestForm({ ...requestForm, bankDetails: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowRequestModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-primary"
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Send Request to Account Manager'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
