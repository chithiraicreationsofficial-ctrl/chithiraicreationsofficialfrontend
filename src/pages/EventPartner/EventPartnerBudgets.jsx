import React, { useState, useEffect } from 'react';
import {
  FiDollarSign, FiPieChart, FiAlertTriangle, FiCheckCircle,
  FiRefreshCw
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import '../EventAdmin/EventAdmin.css';

export default function EventPartnerBudgets() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [budgetData, setBudgetData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventService.getAllEvents()
      .then(res => {
        if (res.data?.success && res.data.events) {
          setEvents(res.data.events);
          if (res.data.events.length > 0) {
            setSelectedEventId(res.data.events[0].id);
          } else {
            setLoading(false);
          }
        }
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const fetchBudgetDetails = async (eventId) => {
    if (!eventId) return;
    try {
      setLoading(true);
      const res = await eventService.getEventBudgets(eventId);
      if (res.data?.success) {
        setBudgetData(res.data);
      }
    } catch (err) {
      console.warn('Failed to load event budget:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedEventId) {
      fetchBudgetDetails(selectedEventId);
    }
  }, [selectedEventId]);

  const event = budgetData?.event || {};
  const categories = budgetData?.categories || [];
  const totalAllocated = categories.reduce((sum, c) => sum + parseFloat(c.allocated_amount || 0), 0);
  const totalSpent = categories.reduce((sum, c) => sum + parseFloat(c.spent_amount || 0), 0);
  const remainingBudget = Math.max(0, parseFloat(event.estimated_budget || 0) - totalSpent);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800' }}>Event Budgets & Allocation Limits</h4>
          <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Inspect allocated budget caps across food, venue, production, prizes, and marketing.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <select
            className="ea-form-control"
            style={{ width: 'auto', fontWeight: '700' }}
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.name}</option>
            ))}
          </select>
          <button onClick={() => fetchBudgetDetails(selectedEventId)} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="ea-kpi-grid">
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon indigo"><FiDollarSign /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Event Budget</div>
            <div className="ea-kpi-value">₹{parseFloat(event.estimated_budget || 0).toLocaleString('en-IN')}</div>
            <div className="ea-kpi-sub">Approved total cap</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon rose"><FiPieChart /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Approved Expenditure</div>
            <div className="ea-kpi-value" style={{ color: '#dc2626' }}>
              ₹{totalSpent.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Debited against categories</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon emerald"><FiCheckCircle /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Available Headroom</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{remainingBudget.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Remaining budget capacity</div>
          </div>
        </div>
      </div>

      {/* Categories Table */}
      <div className="ea-card">
        <div className="ea-card-header">
          <h5>📑 Budget Categories & Utilization Status</h5>
          <span className="ea-badge ea-badge-info">{event.name}</span>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Category Name</th>
                <th>Allocated Amount</th>
                <th>Actual Spent</th>
                <th>Remaining</th>
                <th>Utilization</th>
                <th>Condition</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#10b981' }} />
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No budget categories defined for this event yet.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => {
                  const alloc = parseFloat(cat.allocated_amount);
                  const spent = parseFloat(cat.spent_amount);
                  const rem = Math.max(0, alloc - spent);
                  const util = cat.utilization || 0;
                  const isOver = cat.isOverspent;

                  return (
                    <tr key={cat.id}>
                      <td>
                        <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>{cat.category_name}</strong>
                        {cat.notes && (
                          <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{cat.notes}</div>
                        )}
                      </td>
                      <td><strong>₹{alloc.toLocaleString('en-IN')}</strong></td>
                      <td style={{ color: isOver ? '#ef4444' : '#1e293b', fontWeight: '700' }}>
                        ₹{spent.toLocaleString('en-IN')}
                      </td>
                      <td style={{ color: isOver ? '#ef4444' : '#059669', fontWeight: '700' }}>
                        {isOver ? `-₹${(spent - alloc).toLocaleString('en-IN')}` : `₹${rem.toLocaleString('en-IN')}`}
                      </td>
                      <td style={{ minWidth: '120px' }}>
                        <div style={{ fontSize: '0.74rem', marginBottom: '3px' }}>{util}%</div>
                        <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{
                            width: `${Math.min(100, util)}%`,
                            height: '100%',
                            background: isOver ? '#ef4444' : util > 85 ? '#f59e0b' : '#10b981'
                          }} />
                        </div>
                      </td>
                      <td>
                        {isOver ? (
                          <span className="ea-badge ea-badge-danger"><FiAlertTriangle /> Overspent</span>
                        ) : (
                          <span className="ea-badge ea-badge-success"><FiCheckCircle /> Available</span>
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
    </div>
  );
}
