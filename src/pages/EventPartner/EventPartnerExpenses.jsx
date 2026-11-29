import React, { useState, useEffect } from 'react';
import {
  FiFileText, FiPlus, FiCheckCircle, FiClock, FiDollarSign,
  FiEye, FiRefreshCw, FiExternalLink, FiUploadCloud
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import '../EventAdmin/EventAdmin.css';

export default function EventPartnerExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEventId, setFilterEventId] = useState('ALL');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const partnerProfile = JSON.parse(localStorage.getItem('eventPartnerProfile') || '{}');

  const [form, setForm] = useState({
    eventId: '',
    budgetCategoryId: '',
    expenseTitle: '',
    description: '',
    amount: '',
    expenseDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'UPI',
    paymentSource: 'PARTNER_PERSONAL', // 'EVENT_FUNDS' or 'PARTNER_PERSONAL'
    receiptUrl: '',
    notes: ''
  });

  const fetchExpenses = async (eventId = filterEventId) => {
    try {
      setLoading(true);
      const params = { partnerId: partnerProfile.id };
      if (eventId && eventId !== 'ALL') {
        params.eventId = eventId;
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
    fetchExpenses(filterEventId);
  }, [filterEventId]);

  useEffect(() => {
    // Fetch events
    eventService.getAllEvents()
      .then(res => {
        if (res.data?.success && res.data.events.length > 0) {
          setEvents(res.data.events);
          setForm(f => ({ ...f, eventId: res.data.events[0].id }));
          // Fetch categories for first event
          eventService.getEventBudgets(res.data.events[0].id)
            .then(bRes => {
              if (bRes.data?.success) setCategories(bRes.data.categories);
            });
        }
      });
  }, []);

  const handleEventChange = (eventId) => {
    setForm({ ...form, eventId });
    eventService.getEventBudgets(eventId)
      .then(bRes => {
        if (bRes.data?.success) setCategories(bRes.data.categories);
      });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setForm({ ...form, receiptUrl: reader.result });
      toast.success('Bill receipt uploaded!');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.expenseTitle || !form.amount) {
      toast.error('Expense title and amount are required');
      return;
    }

    try {
      setSubmitting(true);
      const res = await eventService.partnerSubmitExpense({
        ...form,
        partnerId: partnerProfile.id
      });
      if (res.data?.success) {
        toast.success('Expense submitted for Super Admin review!');
        setShowSubmitModal(false);
        setForm({
          eventId: events[0]?.id || 1,
          budgetCategoryId: '',
          expenseTitle: '',
          description: '',
          amount: '',
          expenseDate: new Date().toISOString().split('T')[0],
          paymentMethod: 'UPI',
          paymentSource: 'PARTNER_PERSONAL',
          receiptUrl: '',
          notes: ''
        });
        fetchExpenses();
      }
    } catch (err) {
      toast.error('Failed to submit expense');
    } finally {
      setSubmitting(false);
    }
  };

  const totalSubmitted = expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
  const totalApproved = expenses
    .filter((e) => ['APPROVED', 'REIMBURSED'].includes(e.status))
    .reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
  const totalPersonalAdvances = expenses
    .filter((e) => e.payment_source === 'PARTNER_PERSONAL' && ['APPROVED', 'REIMBURSED'].includes(e.status))
    .reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800' }}>My Event Expenses & Bill Proofs</h4>
          <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Submit bills paid either from Company Event Funds or Personal Advance (eligible for reimbursement).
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

          <button onClick={() => fetchExpenses(filterEventId)} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw />
          </button>
          <button onClick={() => setShowSubmitModal(true)} className="ea-btn ea-btn-primary" style={{ background: '#059669' }}>
            <FiPlus /> Submit New Expense Bill
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="ea-kpi-grid">
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon indigo"><FiFileText /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Bills Filed</div>
            <div className="ea-kpi-value">{expenses.length} Invoices</div>
            <div className="ea-kpi-sub">Gross: ₹{totalSubmitted.toLocaleString('en-IN')}</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon emerald"><FiCheckCircle /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Approved By Admin</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{totalApproved.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Cleared expense sum</div>
          </div>
        </div>

        <div className="ea-kpi-card" style={{ borderLeft: '4px solid #3b82f6' }}>
          <div className="ea-kpi-icon purple"><FiDollarSign /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">My Personal Advances</div>
            <div className="ea-kpi-value" style={{ color: '#2563eb' }}>
              ₹{totalPersonalAdvances.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Recoverable from company</div>
          </div>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="ea-card">
        <div className="ea-card-header">
          <h5>🧾 Expense Register ({expenses.length})</h5>
          <span className="ea-badge ea-badge-success">{partnerProfile.partnerCode}</span>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Expense Title</th>
                <th>Event & Category</th>
                <th>Amount (₹)</th>
                <th>Payment Source</th>
                <th>Date & Method</th>
                <th>Bill / Receipt</th>
                <th>Approval Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#10b981' }} />
                  </td>
                </tr>
              ) : expenses.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No expenses submitted yet. Click "Submit New Expense Bill" above!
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
                      <span className="ea-badge ea-badge-slate">{exp.category_name || 'General'}</span>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.95rem' }}>
                        ₹{parseFloat(exp.amount).toLocaleString('en-IN')}
                      </strong>
                    </td>
                    <td>
                      {exp.payment_source === 'PARTNER_PERSONAL' ? (
                        <span className="ea-badge ea-badge-warning">👤 Personal Advance</span>
                      ) : (
                        <span className="ea-badge ea-badge-info">🏢 Event Fund</span>
                      )}
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8rem' }}>{exp.expense_date}</div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>{exp.payment_method}</span>
                    </td>
                    <td>
                      {exp.receipt_url ? (
                        <button
                          onClick={() => setSelectedReceipt(exp)}
                          className="ea-btn ea-btn-secondary ea-btn-sm"
                        >
                          <FiEye /> View Bill
                        </button>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.75rem', fontStyle: 'italic' }}>No Receipt</span>
                      )}
                    </td>
                    <td>
                      {exp.status === 'PENDING' ? (
                        <span className="ea-badge ea-badge-success" style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0', fontWeight: '700' }}>
                          <FiCheckCircle /> ACTIVE (Submitted)
                        </span>
                      ) : exp.status === 'APPROVED' ? (
                        <span className="ea-badge ea-badge-success">
                          <FiCheckCircle /> APPROVED
                        </span>
                      ) : (
                        <span className="ea-badge ea-badge-danger">
                          {exp.status}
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

      {/* Modal: Submit Expense */}
      {showSubmitModal && (
        <div className="ea-modal-backdrop" onClick={() => setShowSubmitModal(false)}>
          <div className="ea-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ea-modal-header">
              <h4>Submit Event Expense Bill</h4>
              <button
                onClick={() => setShowSubmitModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="ea-modal-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Select Event *</label>
                    <select
                      className="ea-form-control"
                      value={form.eventId}
                      onChange={(e) => handleEventChange(e.target.value)}
                    >
                      {events.map((ev) => (
                        <option key={ev.id} value={ev.id}>{ev.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Budget Cost Category</label>
                    <select
                      className="ea-form-control"
                      value={form.budgetCategoryId}
                      onChange={(e) => setForm({ ...form, budgetCategoryId: e.target.value })}
                    >
                      <option value="">General / Uncategorized</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.category_name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="ea-form-group">
                  <label className="ea-form-label">Expense Title / Vendor *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. Masterclass Chef Ingredient Purchasing"
                    value={form.expenseTitle}
                    onChange={(e) => setForm({ ...form, expenseTitle: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Expense Amount (₹) *</label>
                    <input
                      type="number"
                      className="ea-form-control"
                      placeholder="25000"
                      value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      required
                    />
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Expense Date *</label>
                    <input
                      type="date"
                      className="ea-form-control"
                      value={form.expenseDate}
                      onChange={(e) => setForm({ ...form, expenseDate: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Payment Source Selection: CRITICAL */}
                <div className="ea-form-group" style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  <label className="ea-form-label" style={{ marginBottom: '8px' }}>
                    Payment Source (Who Paid?) *
                  </label>
                  <div style={{ display: 'flex', gap: '16px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.86rem' }}>
                      <input
                        type="radio"
                        name="paymentSource"
                        value="PARTNER_PERSONAL"
                        checked={form.paymentSource === 'PARTNER_PERSONAL'}
                        onChange={(e) => setForm({ ...form, paymentSource: e.target.value })}
                      />
                      <span><strong>Partner Personal Advance</strong> (I paid personally, please reimburse me)</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.86rem' }}>
                      <input
                        type="radio"
                        name="paymentSource"
                        value="EVENT_FUNDS"
                        checked={form.paymentSource === 'EVENT_FUNDS'}
                        onChange={(e) => setForm({ ...form, paymentSource: e.target.value })}
                      />
                      <span><strong>Company / Event Funds</strong> (Paid directly from official account)</span>
                    </label>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Payment Method</label>
                    <select
                      className="ea-form-control"
                      value={form.paymentMethod}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    >
                      <option value="UPI">UPI</option>
                      <option value="Card">Credit / Debit Card</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cash">Cash</option>
                    </select>
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Attach Bill / Receipt Photo</label>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="ea-form-control"
                      onChange={handleFileUpload}
                    />
                  </div>
                </div>

                <div className="ea-form-group">
                  <label className="ea-form-label">Description / Remarks</label>
                  <textarea
                    className="ea-form-control"
                    rows="2"
                    placeholder="Provide vendor invoice reference, items purchased, etc."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowSubmitModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-primary"
                  style={{ background: '#059669' }}
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Submit Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Receipt View */}
      {selectedReceipt && (
        <div className="ea-modal-backdrop" onClick={() => setSelectedReceipt(null)}>
          <div className="ea-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ea-modal-header">
              <h4>Bill Receipt: {selectedReceipt.expense_title}</h4>
              <button
                onClick={() => setSelectedReceipt(null)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>
            <div className="ea-modal-body" style={{ textAlign: 'center', background: '#f8fafc' }}>
              {selectedReceipt.receipt_url.startsWith('data:image') || selectedReceipt.receipt_url.endsWith('.png') || selectedReceipt.receipt_url.endsWith('.jpg') ? (
                <img
                  src={selectedReceipt.receipt_url}
                  alt="Bill"
                  style={{ maxWidth: '100%', maxHeight: '420px', borderRadius: '8px' }}
                />
              ) : (
                <div>
                  <a
                    href={selectedReceipt.receipt_url}
                    target="_blank"
                    rel="noreferrer"
                    className="ea-btn ea-btn-primary"
                  >
                    Open Receipt Link <FiExternalLink />
                  </a>
                </div>
              )}
            </div>
            <div className="ea-modal-footer">
              <button className="ea-btn ea-btn-secondary" onClick={() => setSelectedReceipt(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
