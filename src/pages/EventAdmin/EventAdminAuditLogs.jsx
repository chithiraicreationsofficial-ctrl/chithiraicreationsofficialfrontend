import React, { useState, useEffect } from 'react';
import {
  FiActivity, FiSearch, FiFilter, FiRefreshCw, FiClock,
  FiUser, FiCalendar, FiShield
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [partners, setPartners] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedEventId, setSelectedEventId] = useState('');
  const [selectedPartnerId, setSelectedPartnerId] = useState('');
  const [selectedActionType, setSelectedActionType] = useState('ALL');
  const [search, setSearch] = useState('');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await eventService.getAuditLogs({
        eventId: selectedEventId || undefined,
        partnerId: selectedPartnerId || undefined,
        actionType: selectedActionType !== 'ALL' ? selectedActionType : undefined
      });
      if (res.data?.success) {
        setLogs(res.data.logs);
      }
    } catch (err) {
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    eventService.getAllPartners()
      .then(res => {
        if (res.data?.success) setPartners(res.data.partners);
      })
      .catch(() => {});

    eventService.getAllEvents()
      .then(res => {
        if (res.data?.success && res.data.events) setEvents(res.data.events);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [selectedEventId, selectedPartnerId, selectedActionType]);

  const filteredLogs = logs.filter((log) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      log.user_name?.toLowerCase().includes(term) ||
      log.description?.toLowerCase().includes(term) ||
      log.action_type?.toLowerCase().includes(term) ||
      log.event_name?.toLowerCase().includes(term)
    );
  });

  const getActionBadge = (action) => {
    if (action.includes('APPROVED') || action.includes('CLEARED') || action.includes('PAID')) {
      return <span className="ea-badge ea-badge-success">{action}</span>;
    } else if (action.includes('SUBMITTED') || action.includes('PENDING') || action.includes('ADDED')) {
      return <span className="ea-badge ea-badge-warning">{action}</span>;
    } else if (action.includes('REJECTED') || action.includes('DEACTIVATED')) {
      return <span className="ea-badge ea-badge-danger">{action}</span>;
    } else {
      return <span className="ea-badge ea-badge-info">{action}</span>;
    }
  };

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800' }}>Comprehensive Partner Activity Monitoring</h4>
          <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Append-only tamper-proof audit trail capturing every action performed by all 10 partners.
          </p>
        </div>

        <button onClick={fetchLogs} className="ea-btn ea-btn-secondary" title="Refresh">
          <FiRefreshCw /> Refresh Audit Stream
        </button>
      </div>

      {/* Filter Bar */}
      <div className="ea-card" style={{ marginBottom: '18px' }}>
        <div style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Filter by Event */}
            <div>
              <select
                className="ea-form-control"
                style={{ padding: '6px 12px', fontSize: '0.8rem', width: 'auto', fontWeight: '600', color: '#0f172a' }}
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
              >
                <option value="">🎪 All Events</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    🎪 {ev.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter by Partner */}
            <div>
              <select
                className="ea-form-control"
                style={{ padding: '6px 12px', fontSize: '0.8rem', width: 'auto' }}
                value={selectedPartnerId}
                onChange={(e) => setSelectedPartnerId(e.target.value)}
              >
                <option value="">All Partners & Admins</option>
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.partner_code}: {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter by Action Type */}
            <div>
              <select
                className="ea-form-control"
                style={{ padding: '6px 12px', fontSize: '0.8rem', width: 'auto' }}
                value={selectedActionType}
                onChange={(e) => setSelectedActionType(e.target.value)}
              >
                <option value="ALL">All Action Types</option>
                <option value="PARTNER_LOGIN">Partner Login</option>
                <option value="EVENT_CREATED">Event Created</option>
                <option value="EVENT_STATUS_UPDATED">Event Status Updated</option>
                <option value="BUDGET_CATEGORY_ADDED">Budget Category Added</option>
                <option value="SPONSOR_ADDED">Sponsor Added</option>
                <option value="SPONSORSHIP_PAYMENT_RECORDED">Sponsorship Payment</option>
                <option value="PARTNER_CONTRIBUTION_RECORDED">Partner Contribution</option>
                <option value="EXPENSE_SUBMITTED">Expense Submitted</option>
                <option value="EXPENSE_APPROVED">Expense Approved</option>
                <option value="REIMBURSEMENT_PAID">Reimbursement Paid</option>
              </select>
            </div>
          </div>

          <input
            type="text"
            placeholder="Search action description, partner..."
            className="ea-form-control"
            style={{ width: '260px', padding: '6px 12px', fontSize: '0.82rem' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="ea-card">
        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Date & Timestamp</th>
                <th>Actor & Role</th>
                <th>Action Type</th>
                <th>Event Target</th>
                <th>Audit Description</th>
                <th>Previous Value</th>
                <th>New Value</th>
                <th>IP Address</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#6366f1' }} />
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No audit records matching your filter parameters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <div style={{ fontSize: '0.82rem', fontWeight: '600' }}>
                        {new Date(log.created_at).toLocaleDateString()}
                      </div>
                      <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                        {new Date(log.created_at).toLocaleTimeString()}
                      </span>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.88rem', color: '#0f172a', display: 'block' }}>{log.user_name}</strong>
                      <span className="ea-badge ea-badge-slate" style={{ fontSize: '0.68rem', marginTop: '2px' }}>
                        {log.user_role} {log.partner_code && `(${log.partner_code})`}
                      </span>
                    </td>
                    <td>{getActionBadge(log.action_type)}</td>
                    <td>
                      <span style={{ fontSize: '0.82rem', color: '#4f46e5', fontWeight: '600' }}>
                        {log.event_name || 'Global'}
                      </span>
                    </td>
                    <td style={{ maxWidth: '320px' }}>
                      <span style={{ fontSize: '0.84rem', color: '#1e293b' }}>{log.description}</span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontFamily: 'monospace' }}>
                        {log.previous_value || '—'}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.82rem', color: '#059669', fontWeight: '700', fontFamily: 'monospace' }}>
                        {log.new_value || '—'}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.74rem', color: '#64748b', fontFamily: 'monospace' }}>
                        {log.ip_address || '127.0.0.1'}
                      </span>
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
