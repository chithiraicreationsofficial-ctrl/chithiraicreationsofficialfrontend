import React, { useState, useEffect } from 'react';
import {
  FiCalendar, FiCheckCircle, FiClock, FiMapPin,
  FiDollarSign, FiRefreshCw, FiChevronDown, FiChevronUp,
  FiAward, FiUsers, FiCreditCard
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import '../EventAdmin/EventAdmin.css';

export default function EventPartnerEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedEventId, setExpandedEventId] = useState(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await eventService.getAllEvents();
      if (res.data?.success) {
        setEvents(res.data.events);
      }
    } catch (err) {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const toggleExpand = (id) => {
    setExpandedEventId(prev => prev === id ? null : id);
  };

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800' }}>Events Master & Committee Roster</h4>
          <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Official events created and budgeted by Super Admin. Click any event to expand its financial breakdown.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={fetchEvents} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw /> Refresh Events
          </button>
        </div>
      </div>

      {/* Events Table */}
      <div className="ea-card">
        <div className="ea-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h5 style={{ margin: 0, fontWeight: '700' }}>🎪 All Company Events</h5>
          <span className="ea-badge ea-badge-success">Committee Working Space</span>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>EVENT (CLICK TO EXPAND DETAILS)</th>
                <th>EVENT DATE & VENUE</th>
                <th>ESTIMATED BUDGET</th>
                <th>SPONSOR BUDGET</th>
                <th>PARTNER SHARE</th>
                <th>STATUS</th>
                <th>DETAILS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#059669' }} />
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No events active at the moment. Events are scheduled and launched by Super Admin.
                  </td>
                </tr>
              ) : (
                events.map((ev) => {
                  const isExpanded = expandedEventId === ev.id;
                  const estBudget = parseFloat(ev.estimated_budget || 0);
                  const sponsorBudget = parseFloat(ev.expected_sponsorship || 0);
                  const partnerShare = parseFloat(ev.expected_partner_contribution || 0);
                  const actualExpenses = parseFloat(ev.actual_expenses || 0);
                  const pendingBudget = Math.max(0, estBudget - actualExpenses);

                  return (
                    <React.Fragment key={ev.id}>
                      <tr style={{ background: isExpanded ? '#f8fafc' : 'transparent', transition: 'background 0.2s' }}>
                        <td>
                          {/* CLICK EVENT NAME TO EXPAND */}
                          <div
                            onClick={() => toggleExpand(ev.id)}
                            style={{
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px'
                            }}
                            title="Click to expand event budget and expenses details"
                          >
                            <span style={{
                              color: isExpanded ? '#059669' : '#64748b',
                              fontSize: '1rem',
                              transition: 'transform 0.2s',
                              display: 'flex',
                              alignItems: 'center'
                            }}>
                              {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
                            </span>
                            <div>
                              <strong style={{ fontSize: '0.96rem', color: '#1e293b', textDecoration: 'underline', textDecorationColor: '#cbd5e1' }}>
                                {ev.name}
                              </strong>
                              <span style={{ fontSize: '0.74rem', color: '#64748b', display: 'block' }}>
                                Category: {ev.category}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.84rem', fontWeight: '600' }}>
                            <FiCalendar style={{ color: '#059669' }} /> {ev.event_date}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.76rem', color: '#64748b', marginTop: '3px' }}>
                            <FiMapPin /> {ev.venue}, {ev.location}
                          </div>
                        </td>
                        <td>
                          <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>
                            ₹{estBudget.toLocaleString('en-IN')}
                          </strong>
                        </td>
                        <td>
                          <strong style={{ color: '#059669', fontSize: '0.92rem' }}>
                            ₹{sponsorBudget.toLocaleString('en-IN')}
                          </strong>
                          <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748b' }}>
                            Received: ₹{parseFloat(ev.sponsor_collected || 0).toLocaleString('en-IN')}
                          </span>
                        </td>
                        <td>
                          <strong style={{ color: '#4338ca', fontSize: '0.92rem' }}>
                            ₹{partnerShare.toLocaleString('en-IN')}
                          </strong>
                          <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748b' }}>
                            (₹{(partnerShare / 10).toLocaleString('en-IN')} / partner)
                          </span>
                        </td>
                        <td>
                          <span className="ea-badge ea-badge-success">
                            <FiCheckCircle /> {ev.status}
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={() => toggleExpand(ev.id)}
                            className="ea-btn ea-btn-secondary ea-btn-sm"
                            style={{ fontSize: '0.74rem', padding: '4px 8px' }}
                          >
                            {isExpanded ? 'Hide Details' : 'View Details'}
                          </button>
                        </td>
                      </tr>

                      {/* ========================================================
                          EXPANDED DETAIL SECTION (Common for all Partners & Admin)
                          1. 3 Top metrics: Estimated Budget, Sponsor Provide, Partner Provide
                          2. Below: Expenses list & Pending Budget for this event
                          ======================================================== */}
                      {isExpanded && (
                        <tr>
                          <td colSpan="7" style={{ padding: '0', background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                            <div style={{ padding: '20px 24px' }}>
                              <div style={{ marginBottom: '14px' }}>
                                <h5 style={{ margin: 0, fontWeight: '800', color: '#0f172a' }}>
                                  🎪 {ev.name} • Financial Intelligence & Breakdown
                                </h5>
                                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                  Venue: {ev.venue}, {ev.location} • Target Date: {ev.event_date}
                                </span>
                              </div>

                              {/* 1. THE THREE CARDS ABOVE */}
                              <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                                gap: '14px',
                                marginBottom: '20px'
                              }}>
                                {/* Card 1: Estimated Total Budget */}
                                <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#4f46e5', marginBottom: '8px' }}>
                                    <span style={{ fontSize: '0.78rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                      1. Estimated Total Budget
                                    </span>
                                    <FiDollarSign style={{ fontSize: '1.2rem' }} />
                                  </div>
                                  <div style={{ fontSize: '1.45rem', fontWeight: '800', color: '#0f172a' }}>
                                    ₹{estBudget.toLocaleString('en-IN')}
                                  </div>
                                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
                                    Total estimated budget allocation
                                  </div>
                                </div>

                                {/* Card 2: Sponsor Budget (Provide / Estimated) */}
                                <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#059669', marginBottom: '8px' }}>
                                    <span style={{ fontSize: '0.78rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                      2. Sponsor Budget (Target)
                                    </span>
                                    <FiAward style={{ fontSize: '1.2rem' }} />
                                  </div>
                                  <div style={{ fontSize: '1.45rem', fontWeight: '800', color: '#059669' }}>
                                    ₹{sponsorBudget.toLocaleString('en-IN')}
                                  </div>
                                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px', display: 'flex', justifyContent: 'space-between' }}>
                                    <span>Collected: <strong>₹{parseFloat(ev.sponsor_collected || 0).toLocaleString('en-IN')}</strong></span>
                                    <span>Pending: <strong style={{ color: '#d97706' }}>₹{parseFloat(ev.sponsor_pending || sponsorBudget).toLocaleString('en-IN')}</strong></span>
                                  </div>
                                </div>

                                {/* Card 3: Partner Share Amount (Provide / Pending) */}
                                <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#4338ca', marginBottom: '8px' }}>
                                    <span style={{ fontSize: '0.78rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                      3. Partner Share (Provide)
                                    </span>
                                    <FiUsers style={{ fontSize: '1.2rem' }} />
                                  </div>
                                  <div style={{ fontSize: '1.45rem', fontWeight: '800', color: '#4338ca' }}>
                                    ₹{partnerShare.toLocaleString('en-IN')}
                                  </div>
                                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px', display: 'flex', justifyContent: 'space-between' }}>
                                    <span>Paid: <strong>₹{parseFloat(ev.partner_collected || 0).toLocaleString('en-IN')}</strong></span>
                                    <span>Pending: <strong style={{ color: '#d97706' }}>₹{parseFloat(ev.partner_pending || partnerShare).toLocaleString('en-IN')}</strong></span>
                                  </div>
                                </div>
                              </div>

                              {/* 2. REMAINING / PENDING BUDGET SUMMARY BANNER */}
                              <div style={{
                                background: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)',
                                color: '#ffffff',
                                borderRadius: '12px',
                                padding: '14px 18px',
                                marginBottom: '18px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '12px'
                              }}>
                                <div>
                                  <div style={{ fontSize: '0.82rem', textTransform: 'uppercase', opacity: 0.8, letterSpacing: '0.05em', fontWeight: '700' }}>
                                    Remaining Budget To Be Spent for This Event
                                  </div>
                                  <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#a7f3d0', marginTop: '2px' }}>
                                    ₹{pendingBudget.toLocaleString('en-IN')} Pending Balance
                                  </div>
                                </div>
                                <div style={{ fontSize: '0.85rem', textAlign: 'right', opacity: 0.9 }}>
                                  <div>Total Budget: <strong>₹{estBudget.toLocaleString('en-IN')}</strong></div>
                                  <div>Actual Expenses Spent: <strong style={{ color: '#fca5a5' }}>₹{actualExpenses.toLocaleString('en-IN')}</strong></div>
                                </div>
                              </div>

                              {/* 3. EXPENSES BREAKDOWN TABLE */}
                              <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                                <div style={{ padding: '12px 16px', background: '#f1f5f9', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <strong style={{ fontSize: '0.88rem', color: '#334155' }}>
                                    📋 Event Expenses (e.g. Venue, Catering, Technical Setup)
                                  </strong>
                                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                                    {ev.expenses?.length || 0} expense item(s) logged
                                  </span>
                                </div>

                                {!ev.expenses || ev.expenses.length === 0 ? (
                                  <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
                                    No expenses recorded yet for this event.
                                  </div>
                                ) : (
                                  <table className="ea-table" style={{ margin: 0 }}>
                                    <thead>
                                      <tr style={{ background: '#fafafa' }}>
                                        <th>EXPENSE ITEM</th>
                                        <th>CATEGORY</th>
                                        <th>AMOUNT (₹)</th>
                                        <th>PAYMENT SOURCE</th>
                                        <th>DATE</th>
                                        <th>STATUS</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {ev.expenses.map((exp) => (
                                        <tr key={exp.id}>
                                          <td>
                                            <strong>{exp.expense_title}</strong>
                                            {exp.description && (
                                              <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b' }}>
                                                {exp.description}
                                              </span>
                                            )}
                                          </td>
                                          <td>
                                            <span className="ea-badge ea-badge-info">{exp.category_name || 'General'}</span>
                                          </td>
                                          <td>
                                            <strong style={{ color: '#dc2626' }}>
                                              ₹{parseFloat(exp.amount).toLocaleString('en-IN')}
                                            </strong>
                                          </td>
                                          <td>
                                            <span style={{ fontSize: '0.78rem', color: exp.payment_source === 'EVENT_FUNDS' ? '#059669' : '#4338ca', fontWeight: '600' }}>
                                              {exp.payment_source === 'EVENT_FUNDS' ? 'Event Funds' : 'Partner Personal Advance'}
                                            </span>
                                          </td>
                                          <td style={{ fontSize: '0.82rem' }}>{exp.expense_date}</td>
                                          <td>
                                            <span className="ea-badge ea-badge-success">
                                              <FiCheckCircle /> {exp.status}
                                            </span>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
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
