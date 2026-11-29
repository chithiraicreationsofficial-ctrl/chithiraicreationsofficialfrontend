import React, { useState, useEffect } from 'react';
import {
  FiTrendingUp, FiSearch, FiFilter, FiDownload, FiRefreshCw,
  FiArrowUpRight, FiArrowDownRight, FiCheckCircle
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEventId, setFilterEventId] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    eventService.getAllEvents()
      .then(res => {
        if (res.data?.success && res.data.events) {
          setEvents(res.data.events);
        }
      })
      .catch(() => {});
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = { transactionType: filterType };
      if (filterEventId && filterEventId !== 'ALL') {
        params.eventId = filterEventId;
      }
      const res = await eventService.getAllTransactions(params);
      if (res.data?.success) {
        setTransactions(res.data.transactions);
      }
    } catch (err) {
      toast.error('Failed to load transaction ledger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [filterEventId, filterType]);

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      toast.error('No transactions to export');
      return;
    }

    const headers = ['Transaction Ref', 'Event Name', 'Partner', 'Type', 'Amount (INR)', 'Date', 'Method', 'Reference #', 'Status', 'Description'];
    const rows = transactions.map((t) => [
      t.transaction_ref,
      `"${t.event_name || ''}"`,
      `"${t.partner_name || 'System'}"`,
      t.transaction_type,
      t.amount,
      t.transaction_date,
      t.payment_method || '',
      `"${t.reference_number || ''}"`,
      t.status,
      `"${t.description || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Event_Financial_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Transaction ledger exported as CSV!');
  };

  const getTxnTypeBadge = (type) => {
    switch (type) {
      case 'SPONSORSHIP_INCOME':
        return <span className="ea-badge ea-badge-success"><FiArrowUpRight /> Sponsorship Income</span>;
      case 'PARTNER_CONTRIBUTION':
        return <span className="ea-badge ea-badge-purple"><FiArrowUpRight /> Partner Contribution</span>;
      case 'EVENT_EXPENSE':
        return <span className="ea-badge ea-badge-danger"><FiArrowDownRight /> Event Expense</span>;
      case 'PARTNER_REIMBURSEMENT':
        return <span className="ea-badge ea-badge-warning"><FiArrowDownRight /> Reimbursement Paid</span>;
      case 'PARTNER_ADVANCE':
        return <span className="ea-badge ea-badge-info">Partner Advance</span>;
      default:
        return <span className="ea-badge ea-badge-slate">{type}</span>;
    }
  };

  const filtered = transactions.filter((t) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      t.transaction_ref?.toLowerCase().includes(term) ||
      t.event_name?.toLowerCase().includes(term) ||
      t.description?.toLowerCase().includes(term) ||
      t.reference_number?.toLowerCase().includes(term)
    );
  });

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800' }}>Centralized Financial Transaction Ledger</h4>
          <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Audited single-entry ledger tracking all incomes, partner equity, expenses, and reimbursements.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={fetchTransactions} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw />
          </button>
          <button onClick={handleExportCSV} className="ea-btn ea-btn-primary">
            <FiDownload /> Export Ledger CSV
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="ea-card" style={{ marginBottom: '18px' }}>
        <div style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {[
              { id: 'ALL', label: 'All Transactions' },
              { id: 'SPONSORSHIP_INCOME', label: 'Sponsorships' },
              { id: 'PARTNER_CONTRIBUTION', label: 'Contributions' },
              { id: 'EVENT_EXPENSE', label: 'Expenses' },
              { id: 'PARTNER_REIMBURSEMENT', label: 'Reimbursements' }
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setFilterType(st.id)}
                style={{
                  background: filterType === st.id ? '#0f172a' : '#f8fafc',
                  color: filterType === st.id ? '#ffffff' : '#475569',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  padding: '5px 12px',
                  fontSize: '0.78rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <select
              className="ea-form-control"
              style={{ width: 'auto', padding: '6px 12px', fontSize: '0.82rem', fontWeight: '600', color: '#0f172a', background: '#f8fafc', borderColor: '#cbd5e1' }}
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

            <input
              type="text"
              placeholder="Search reference, description..."
              className="ea-form-control"
              style={{ width: '220px', padding: '6px 12px', fontSize: '0.82rem' }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="ea-card">
        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Transaction Ref</th>
                <th>Event & Description</th>
                <th>Partner Involved</th>
                <th>Transaction Type</th>
                <th>Amount (₹)</th>
                <th>Date</th>
                <th>Payment Method</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#6366f1' }} />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No transactions matching your criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => {
                  const isCredit = ['SPONSORSHIP_INCOME', 'PARTNER_CONTRIBUTION'].includes(t.transaction_type);
                  return (
                    <tr key={t.id}>
                      <td>
                        <strong style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{t.transaction_ref}</strong>
                        {t.reference_number && (
                          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Ref: {t.reference_number}</div>
                        )}
                      </td>
                      <td>
                        <strong style={{ fontSize: '0.9rem', color: '#0f172a', display: 'block' }}>{t.event_name || 'Event Management'}</strong>
                        <span style={{ fontSize: '0.76rem', color: '#475569' }}>{t.description}</span>
                      </td>
                      <td>
                        {t.partner_name ? (
                          <>
                            <span style={{ fontWeight: '600', fontSize: '0.84rem' }}>{t.partner_name}</span>
                            <div style={{ fontSize: '0.72rem', color: '#6366f1' }}>{t.partner_code}</div>
                          </>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>Super Admin</span>
                        )}
                      </td>
                      <td>{getTxnTypeBadge(t.transaction_type)}</td>
                      <td>
                        <strong style={{
                          fontSize: '1rem',
                          color: isCredit ? '#059669' : '#dc2626'
                        }}>
                          {isCredit ? '+' : '-'}₹{parseFloat(t.amount).toLocaleString('en-IN')}
                        </strong>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.82rem' }}>{t.transaction_date}</span>
                      </td>
                      <td>
                        <span className="ea-badge ea-badge-slate">{t.payment_method || 'Internal'}</span>
                      </td>
                      <td>
                        <span className="ea-badge ea-badge-success"><FiCheckCircle /> Completed</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
