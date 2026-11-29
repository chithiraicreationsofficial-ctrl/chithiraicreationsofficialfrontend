import React, { useState, useEffect } from 'react';
import {
  FiCalendar, FiPlus, FiCheckCircle, FiXCircle, FiClock,
  FiMapPin, FiDollarSign, FiSearch, FiRefreshCw, FiTrash2,
  FiChevronDown, FiChevronUp, FiAward, FiUsers, FiTrendingDown,
  FiCreditCard, FiAlertTriangle
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export const TAMIL_NADU_CITIES = [
  'Madurai',
  'Chennai',
  'Coimbatore',
  'Tiruchirappalli (Trichy)',
  'Salem',
  'Tirunelveli',
  'Tiruppur',
  'Erode',
  'Vellore',
  'Thanjavur',
  'Dindigul',
  'Thoothukudi (Tuticorin)',
  'Nagercoil (Kanyakumari)',
  'Kanchipuram',
  'Karur',
  'Cuddalore',
  'Sivaganga',
  'Virudhunagar',
  'Villupuram',
  'Namakkal',
  'Pudukkottai',
  'Nagapattinam',
  'Theni',
  'Ramanathapuram',
  'Dharmapuri',
  'Krishnagiri',
  'Nilgiris (Ooty)',
  'Ariyalur',
  'Perambalur',
  'Tiruvannamalai',
  'Tiruvallur',
  'Ranipet',
  'Tenkasi',
  'Tirupathur',
  'Chengalpattu',
  'Kallakurichi',
  'Mayiladuthurai'
];

export default function EventAdminEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);
  const [deleteSingleEventTarget, setDeleteSingleEventTarget] = useState(null); // { id, name }
  const [deletingSingle, setDeletingSingle] = useState(false);
  const [creating, setCreating] = useState(false);
  const [expandedEventId, setExpandedEventId] = useState(null);

  // Quick Expense Modal State
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [selectedEventForExpense, setSelectedEventForExpense] = useState(null);
  const [expenseForm, setExpenseForm] = useState({
    expenseTitle: '',
    categoryName: 'Venue',
    amount: '',
    paymentSource: 'EVENT_FUNDS',
    paymentMethod: 'Bank Transfer',
    expenseDate: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const [savingExpense, setSavingExpense] = useState(false);

  // Event Creation Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Cultural & Culinary',
    eventDate: '',
    venue: '',
    location: 'Madurai',
    estimatedBudget: '500000',
    expectedSponsorship: '300000',
    coordinatorName: 'Super Admin',
    bannerUrl: ''
  });

  // Calculate live partner share: Estimated Budget - Sponsor Estimated Budget
  const estBudgetNum = parseFloat(formData.estimatedBudget) || 0;
  const sponsorBudgetNum = parseFloat(formData.expectedSponsorship) || 0;
  const calculatedPartnerShare = Math.max(0, estBudgetNum - sponsorBudgetNum);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await eventService.getAllEvents({ status: filterStatus, search });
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
  }, [filterStatus]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEvents();
  };

  const toggleExpand = (id) => {
    setExpandedEventId(prev => prev === id ? null : id);
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await eventService.updateEventStatus(id, newStatus, `Super Admin updated status to ${newStatus}`);
      if (res.data?.success) {
        toast.success(`Event status set to ${newStatus}`);
        fetchEvents();
      }
    } catch (err) {
      toast.error('Failed to update event status');
    }
  };

  const confirmDeleteSingleEvent = async () => {
    if (!deleteSingleEventTarget) return;
    try {
      setDeletingSingle(true);
      const res = await eventService.deleteEvent(deleteSingleEventTarget.id);
      if (res.data?.success) {
        toast.success(`Event "${deleteSingleEventTarget.name}" deleted successfully`);
        setDeleteSingleEventTarget(null);
        if (expandedEventId === deleteSingleEventTarget.id) {
          setExpandedEventId(null);
        }
        fetchEvents();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete event');
    } finally {
      setDeletingSingle(false);
    }
  };

  const handleDeleteAllEvents = async () => {
    try {
      const res = await eventService.deleteAllEvents();
      if (res.data?.success) {
        toast.success('All events have been deleted successfully!');
        setShowDeleteAllConfirm(false);
        fetchEvents();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete all events');
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.eventDate || !formData.venue) {
      toast.error('Event Name, Date, and Venue are required');
      return;
    }
    if (!formData.estimatedBudget || parseFloat(formData.estimatedBudget) <= 0) {
      toast.error('Please enter a valid Estimated Total Budget');
      return;
    }

    try {
      setCreating(true);
      const payload = {
        ...formData,
        estimatedBudget: estBudgetNum,
        expectedSponsorship: sponsorBudgetNum,
        expectedPartnerContribution: calculatedPartnerShare
      };

      const res = await eventService.createEvent(payload);
      if (res.data?.success) {
        toast.success(`Event "${formData.name}" successfully created!`);
        setShowCreateModal(false);
        setFormData({
          name: '',
          description: '',
          category: 'Cultural & Culinary',
          eventDate: '',
          venue: '',
          location: 'Madurai',
          estimatedBudget: '500000',
          expectedSponsorship: '300000',
          coordinatorName: 'Super Admin',
          bannerUrl: ''
        });
        fetchEvents();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event');
    } finally {
      setCreating(false);
    }
  };

  // Open Quick Expense Modal
  const handleOpenExpenseModal = (ev) => {
    setSelectedEventForExpense(ev);
    setExpenseForm({
      expenseTitle: '',
      categoryName: 'Venue',
      amount: '',
      paymentSource: 'EVENT_FUNDS',
      paymentMethod: 'Bank Transfer',
      expenseDate: new Date().toISOString().split('T')[0],
      notes: ''
    });
    setShowExpenseModal(true);
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    if (!expenseForm.expenseTitle || !expenseForm.amount) {
      toast.error('Expense title and amount are required');
      return;
    }

    try {
      setSavingExpense(true);
      // Post expense directly to admin expenses
      const res = await eventService.addExpense({
        eventId: selectedEventForExpense.id,
        partnerId: 1, // Super Admin / Lead Partner
        expenseTitle: expenseForm.expenseTitle,
        categoryName: expenseForm.categoryName,
        amount: parseFloat(expenseForm.amount),
        paymentSource: expenseForm.paymentSource,
        paymentMethod: expenseForm.paymentMethod,
        expenseDate: expenseForm.expenseDate,
        notes: expenseForm.notes
      });
      if (res.data?.success) {
        toast.success(`Expense of ₹${parseFloat(expenseForm.amount).toLocaleString('en-IN')} added & approved!`);
        setShowExpenseModal(false);
        fetchEvents();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to log expense');
    } finally {
      setSavingExpense(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED': return <span className="ea-badge ea-badge-success"><FiCheckCircle /> Approved</span>;
      case 'PENDING_APPROVAL': return <span className="ea-badge ea-badge-warning"><FiClock /> Pending</span>;
      case 'ONGOING': return <span className="ea-badge ea-badge-info">Ongoing</span>;
      case 'COMPLETED': return <span className="ea-badge ea-badge-purple">Completed</span>;
      case 'REJECTED': return <span className="ea-badge ea-badge-danger"><FiXCircle /> Rejected</span>;
      default: return <span className="ea-badge ea-badge-slate">{status}</span>;
    }
  };

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800' }}>Event Master Directory</h4>
          <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Super Admin event creator with automated budget breakdown & expandable financials.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {events.length > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowDeleteAllConfirm(true);
              }}
              className="ea-btn ea-btn-danger"
              style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5' }}
            >
              <FiTrash2 /> Delete All Events
            </button>
          )}

          <button onClick={fetchEvents} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw />
          </button>
          <button onClick={() => setShowCreateModal(true)} className="ea-btn ea-btn-primary">
            <FiPlus /> Create New Event
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="ea-card" style={{ marginBottom: '18px' }}>
        <div style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            {['ALL', 'APPROVED', 'ONGOING', 'COMPLETED'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                style={{
                  background: filterStatus === st ? '#0f172a' : '#f8fafc',
                  color: filterStatus === st ? '#ffffff' : '#475569',
                  border: '1px solid #cbd5e1',
                  borderRadius: '7px',
                  padding: '6px 12px',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              placeholder="Search event name or location..."
              className="ea-form-control"
              style={{ width: '240px', padding: '6px 12px', fontSize: '0.82rem' }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="ea-btn ea-btn-secondary ea-btn-sm">
              <FiSearch />
            </button>
          </form>
        </div>
      </div>

      {/* Events Roster Table */}
      <div className="ea-card">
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
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#6366f1' }} />
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No events exist currently. Click <strong>"+ Create New Event"</strong> above to launch your first event!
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
                              color: isExpanded ? '#4f46e5' : '#64748b',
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
                            <FiCalendar style={{ color: '#6366f1' }} /> {ev.event_date}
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
                        <td>{getStatusBadge(ev.status)}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <button
                              onClick={() => toggleExpand(ev.id)}
                              className="ea-btn ea-btn-secondary ea-btn-sm"
                              style={{ fontSize: '0.74rem', padding: '4px 8px' }}
                            >
                              {isExpanded ? 'Hide Details' : 'View Details'}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeleteSingleEventTarget({ id: ev.id, name: ev.name });
                              }}
                              className="ea-btn-delete-sleek"
                              title={`Delete ${ev.name}`}
                            >
                              <FiTrash2 /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* ========================================================
                          EXPANDED DETAIL SECTION (As requested by User)
                          1. 3 Top metrics: Estimated Budget, Sponsor Provide, Partner Provide
                          2. Below: Expenses list & Pending Budget for this event
                          ======================================================== */}
                      {isExpanded && (
                        <tr>
                          <td colSpan="7" style={{ padding: '0', background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                            <div style={{ padding: '20px 24px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                                <h5 style={{ margin: 0, fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  🎪 {ev.name} • Financial Intelligence & Breakdown
                                </h5>
                                <button
                                  onClick={() => handleOpenExpenseModal(ev)}
                                  className="ea-btn ea-btn-primary ea-btn-sm"
                                  style={{ background: '#059669' }}
                                >
                                  <FiPlus /> + Log Expense for This Event
                                </button>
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
                                    Total estimated expenditure plan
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
                                background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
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
                                  <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#34d399', marginTop: '2px' }}>
                                    ₹{pendingBudget.toLocaleString('en-IN')} Pending Balance
                                  </div>
                                </div>
                                <div style={{ fontSize: '0.85rem', textAlign: 'right', opacity: 0.9 }}>
                                  <div>Total Budget: <strong>₹{estBudget.toLocaleString('en-IN')}</strong></div>
                                  <div>Actual Expenses Spent: <strong style={{ color: '#f87171' }}>₹{actualExpenses.toLocaleString('en-IN')}</strong></div>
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
                                    No expenses logged yet for this event. Click <strong>"+ Log Expense for This Event"</strong> to record venue, food, or marketing expenses.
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

      {/* Modal: Create Event (Super Admin Only with Auto Partner Share Calculation) */}
      {showCreateModal && (
        <div className="ea-modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="ea-modal" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <div className="ea-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiCalendar style={{ color: '#4f46e5', fontSize: '1.25rem' }} />
                <h4 style={{ margin: 0 }}>Create Event & Allocate Budgets</h4>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.3rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
              <div className="ea-modal-body" style={{ flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
                <div className="ea-form-group">
                  <label className="ea-form-label">Event Name *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. Event 1 or Digital Diwali Festival 2026"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="ea-modal-grid-2">
                  <div className="ea-form-group">
                    <label className="ea-form-label">Category *</label>
                    <select
                      className="ea-form-control"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option value="Cultural & Culinary">Cultural & Culinary</option>
                      <option value="Corporate Summit">Corporate Summit</option>
                      <option value="Exhibition & Expo">Exhibition & Expo</option>
                      <option value="Awards & Gala">Awards & Gala</option>
                      <option value="Music & Entertainment">Music & Entertainment</option>
                    </select>
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Event Date *</label>
                    <input
                      type="date"
                      className="ea-form-control"
                      value={formData.eventDate}
                      onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="ea-modal-grid-2">
                  <div className="ea-form-group">
                    <label className="ea-form-label">Venue *</label>
                    <input
                      type="text"
                      className="ea-form-control"
                      placeholder="e.g. Chennai Trade Centre or Raja Muthiah Mandram"
                      value={formData.venue}
                      onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                      required
                    />
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Location / City (Tamil Nadu) *</label>
                    <select
                      className="ea-form-control"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      required
                    >
                      {TAMIL_NADU_CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city} {city === 'Madurai' ? '📍 (Default)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* ========================================================
                    BUDGET CALCULATION FORMULA SECTION
                    Estimated Total Budget (5L)
                    Sponsor Estimated Budget (3L)
                    => Partner Pending Share: 2L
                    ======================================================== */}
                <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1px solid #cbd5e1', marginTop: '6px', marginBottom: '14px' }}>
                  <div style={{ fontWeight: '800', color: '#1e293b', fontSize: '0.88rem', marginBottom: '8px' }}>
                    💰 Budget & Financial Allocation Plan
                  </div>

                  <div className="ea-modal-grid-2">
                    <div className="ea-form-group">
                      <label className="ea-form-label" style={{ fontWeight: '700' }}>
                        Estimated Total Budget (₹) *
                      </label>
                      <input
                        type="number"
                        className="ea-form-control"
                        placeholder="500000"
                        value={formData.estimatedBudget}
                        onChange={(e) => setFormData({ ...formData, estimatedBudget: e.target.value })}
                        required
                      />
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>e.g. 5,00,000 (5 Lakhs)</span>
                    </div>

                    <div className="ea-form-group">
                      <label className="ea-form-label" style={{ fontWeight: '700' }}>
                        Sponsor Estimated Budget (₹) *
                      </label>
                      <input
                        type="number"
                        className="ea-form-control"
                        placeholder="300000"
                        value={formData.expectedSponsorship}
                        onChange={(e) => setFormData({ ...formData, expectedSponsorship: e.target.value })}
                        required
                      />
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>e.g. 3,00,000 (3 Lakhs)</span>
                    </div>
                  </div>

                  {/* Auto-Calculated Partner Share Amount */}
                  <div className="ea-pending-share-card">
                    <div>
                      <strong style={{ color: '#3730a3', fontSize: '0.88rem', display: 'block' }}>
                        👥 Pending Partner Share Amount:
                      </strong>
                      <div style={{ fontSize: '0.75rem', color: '#4338ca', marginTop: '2px' }}>
                        (₹{estBudgetNum.toLocaleString('en-IN')} Budget − ₹{sponsorBudgetNum.toLocaleString('en-IN')} Sponsor)
                      </div>
                    </div>
                    <div style={{ fontSize: '1.28rem', fontWeight: '800', color: '#3730a3' }}>
                      ₹{calculatedPartnerShare.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '4px', textAlign: 'right' }}>
                    Standard quota: ₹{(calculatedPartnerShare / 10).toLocaleString('en-IN')} per partner across 10 partners
                  </div>
                </div>

                <div className="ea-form-group">
                  <label className="ea-form-label">Description / Scope of Work</label>
                  <textarea
                    rows="2"
                    className="ea-form-control"
                    placeholder="Brief description of event goals, catering, and audience..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-primary"
                  disabled={creating}
                >
                  {creating ? 'Creating...' : 'Create Event & Launch Budget'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Quick Log Expense for Event */}
      {showExpenseModal && selectedEventForExpense && (
        <div className="ea-modal-backdrop" onClick={() => setShowExpenseModal(false)}>
          <div className="ea-modal" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <div className="ea-modal-header">
              <h4 style={{ margin: 0 }}>Log Expense for {selectedEventForExpense.name}</h4>
              <button
                onClick={() => setShowExpenseModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.3rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleExpenseSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
              <div className="ea-modal-body" style={{ flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
                <div className="ea-form-group">
                  <label className="ea-form-label">Expense Title / Item *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. Venue Booking (1 Lakh) or Sound System"
                    value={expenseForm.expenseTitle}
                    onChange={(e) => setExpenseForm({ ...expenseForm, expenseTitle: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Category</label>
                    <select
                      className="ea-form-control"
                      value={expenseForm.categoryName}
                      onChange={(e) => setExpenseForm({ ...expenseForm, categoryName: e.target.value })}
                    >
                      <option value="Venue">Venue</option>
                      <option value="Food & Catering">Food & Catering</option>
                      <option value="Marketing & PR">Marketing & PR</option>
                      <option value="Decorations">Decorations</option>
                      <option value="Technical Setup">Technical Setup</option>
                      <option value="Prizes">Prizes</option>
                      <option value="Other Contingencies">Other Contingencies</option>
                    </select>
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Amount (₹) *</label>
                    <input
                      type="number"
                      className="ea-form-control"
                      placeholder="100000"
                      value={expenseForm.amount}
                      onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Payment Source</label>
                    <select
                      className="ea-form-control"
                      value={expenseForm.paymentSource}
                      onChange={(e) => setExpenseForm({ ...expenseForm, paymentSource: e.target.value })}
                    >
                      <option value="EVENT_FUNDS">Company / Event Funds</option>
                      <option value="PARTNER_PERSONAL">Partner Personal Advance</option>
                    </select>
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Expense Date</label>
                    <input
                      type="date"
                      className="ea-form-control"
                      value={expenseForm.expenseDate}
                      onChange={(e) => setExpenseForm({ ...expenseForm, expenseDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="ea-form-group">
                  <label className="ea-form-label">Notes</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. Advance paid to venue authority"
                    value={expenseForm.notes}
                    onChange={(e) => setExpenseForm({ ...expenseForm, notes: e.target.value })}
                  />
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowExpenseModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-primary"
                  style={{ background: '#059669' }}
                  disabled={savingExpense}
                >
                  {savingExpense ? 'Logging...' : 'Save & Deduct from Budget'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Single Event Delete Confirmation Modal */}
      {deleteSingleEventTarget && (
        <div className="ea-modal-backdrop" onClick={() => setDeleteSingleEventTarget(null)}>
          <div className="ea-modal" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div className="ea-modal-header" style={{ borderBottom: '1px solid #ffe4e6' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e11d48' }}>
                <FiAlertTriangle style={{ fontSize: '1.3rem' }} />
                <h4 style={{ margin: 0, color: '#be123c' }}>Delete Event</h4>
              </div>
              <button
                onClick={() => setDeleteSingleEventTarget(null)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: '#64748b' }}
              >
                &times;
              </button>
            </div>
            <div className="ea-modal-body">
              <p style={{ color: '#334155', fontSize: '0.92rem', lineHeight: '1.5', margin: 0 }}>
                Are you sure you want to delete event <strong>"{deleteSingleEventTarget.name}"</strong>? All associated budgets, expenses, and records will be deleted.
              </p>
            </div>
            <div className="ea-modal-footer" style={{ background: '#fff1f2' }}>
              <button
                type="button"
                className="ea-btn ea-btn-secondary"
                onClick={() => setDeleteSingleEventTarget(null)}
                disabled={deletingSingle}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ea-btn-delete-sleek"
                style={{ background: '#e11d48', color: '#ffffff', border: 'none', padding: '8px 16px' }}
                onClick={confirmDeleteSingleEvent}
                disabled={deletingSingle}
              >
                {deletingSingle ? 'Deleting...' : 'Yes, Delete Event'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete All Events Confirmation Modal */}
      {showDeleteAllConfirm && (
        <div className="ea-modal-backdrop" onClick={() => setShowDeleteAllConfirm(false)}>
          <div className="ea-modal" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
            <div className="ea-modal-header" style={{ borderBottom: '1px solid #fee2e2' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#dc2626' }}>
                <FiAlertTriangle style={{ fontSize: '1.4rem' }} />
                <h4 style={{ margin: 0, color: '#dc2626' }}>Confirm Delete All Events</h4>
              </div>
              <button
                onClick={() => setShowDeleteAllConfirm(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.3rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>
            <div className="ea-modal-body">
              <p style={{ color: '#334155', fontSize: '0.92rem', lineHeight: '1.5', margin: 0 }}>
                Are you sure you want to <strong>delete all events</strong>? This will permanently wipe all existing events, event budgets, sponsors, contributions, and expenses so you can start completely fresh.
              </p>
            </div>
            <div className="ea-modal-footer">
              <button
                type="button"
                className="ea-btn ea-btn-secondary"
                onClick={() => setShowDeleteAllConfirm(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ea-btn ea-btn-danger"
                onClick={handleDeleteAllEvents}
              >
                Yes, Delete All Events
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
