import React, { useState, useEffect } from 'react';
import {
  FiCreditCard, FiCheckCircle, FiClock, FiDollarSign,
  FiRefreshCw
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import '../EventAdmin/EventAdmin.css';

export default function EventPartnerReimbursements() {
  const [reimbursements, setReimbursements] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEventId, setFilterEventId] = useState('ALL');

  const partnerProfile = JSON.parse(localStorage.getItem('eventPartnerProfile') || '{}');

  useEffect(() => {
    eventService.getAllEvents()
      .then(res => {
        if (res.data?.success && res.data.events) {
          setEvents(res.data.events);
        }
      })
      .catch(() => {});
  }, []);

  const fetchReimbursements = async (eventId = filterEventId) => {
    try {
      setLoading(true);
      const params = { partnerId: partnerProfile.id };
      if (eventId && eventId !== 'ALL') {
        params.eventId = eventId;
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
    fetchReimbursements(filterEventId);
  }, [filterEventId]);

  const totalClaimed = reimbursements.reduce((sum, r) => sum + parseFloat(r.amount_requested || 0), 0);
  const totalSettled = reimbursements
    .filter((r) => r.status === 'PAID')
    .reduce((sum, r) => sum + parseFloat(r.amount_paid || 0), 0);
  const pendingSettlement = Math.max(0, totalClaimed - totalSettled);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800' }}>My Personal Advance Reimbursements</h4>
          <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Claims for out-of-pocket expenses paid personally on behalf of events.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Event Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b' }}>Event:</span>
            <select
              className="ea-form-control"
              style={{ padding: '6px 12px', fontSize: '0.82rem', fontWeight: '600', color: '#0f172a', background: '#f8fafc', borderColor: '#cbd5e1', borderRadius: '8px', minWidth: '170px' }}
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

          <button onClick={() => fetchReimbursements(filterEventId)} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw /> Refresh Claims
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="ea-kpi-grid">
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon indigo"><FiDollarSign /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Out-of-Pocket Advances</div>
            <div className="ea-kpi-value">₹{totalClaimed.toLocaleString('en-IN')}</div>
            <div className="ea-kpi-sub">Total personal expenses approved</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon emerald"><FiCheckCircle /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Reimbursements Received</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{totalSettled.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Credited into my personal account</div>
          </div>
        </div>

        <div className="ea-kpi-card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <div className="ea-kpi-icon amber"><FiClock /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Pending Claim Balance</div>
            <div className="ea-kpi-value" style={{ color: pendingSettlement > 0 ? '#d97706' : '#10b981' }}>
              ₹{pendingSettlement.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">{pendingSettlement === 0 ? 'All cleared' : 'Awaiting payment from admin'}</div>
          </div>
        </div>
      </div>

      {/* Reimbursements Register Table */}
      <div className="ea-card">
        <div className="ea-card-header">
          <h5>💳 Personal Advance Settlement Register</h5>
          <span className="ea-badge ea-badge-success">{partnerProfile.partnerCode}</span>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Event Target</th>
                <th>Advance Description</th>
                <th>Claim Amount (₹)</th>
                <th>Settled Amount (₹)</th>
                <th>Status</th>
                <th>Bank Payment Reference</th>
                <th>Settlement Date</th>
                <th>Super Admin Notes</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#10b981' }} />
                  </td>
                </tr>
              ) : reimbursements.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No personal advance reimbursement claims on file.
                  </td>
                </tr>
              ) : (
                reimbursements.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong style={{ fontSize: '0.88rem' }}>{r.event_name}</strong>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#0f172a' }}>
                        {r.expense_title || 'Event personal expenditure'}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: '#ea580c', fontSize: '0.95rem' }}>
                        ₹{parseFloat(r.amount_requested).toLocaleString('en-IN')}
                      </strong>
                    </td>
                    <td style={{ color: '#059669', fontWeight: '800' }}>
                      ₹{parseFloat(r.amount_paid || 0).toLocaleString('en-IN')}
                    </td>
                    <td>
                      {r.status === 'PAID' ? (
                        <span className="ea-badge ea-badge-success"><FiCheckCircle /> Cleared</span>
                      ) : (
                        <span className="ea-badge ea-badge-warning"><FiClock /> In Review</span>
                      )}
                    </td>
                    <td>
                      {r.payment_reference ? (
                        <code style={{ fontSize: '0.82rem', fontWeight: '700' }}>{r.payment_reference}</code>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>—</span>
                      )}
                    </td>
                    <td>
                      {r.payment_date || '—'}
                    </td>
                    <td>
                      <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{r.notes || '—'}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
