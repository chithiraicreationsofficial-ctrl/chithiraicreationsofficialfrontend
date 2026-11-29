import React, { useState, useEffect } from 'react';
import {
  FiDollarSign, FiPlus, FiAlertTriangle, FiCheckCircle,
  FiPieChart, FiLayers, FiRefreshCw
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminBudgets() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [budgetData, setBudgetData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [addingCat, setAddingCat] = useState(false);

  const [newCat, setNewCat] = useState({
    categoryName: '',
    allocatedAmount: '',
    notes: ''
  });

  // Fetch events list for selector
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

  const handleAddCategorySubmit = async (e) => {
    e.preventDefault();
    if (!newCat.categoryName || !newCat.allocatedAmount) {
      toast.error('Category name and allocation are required');
      return;
    }

    try {
      setAddingCat(true);
      const res = await eventService.addBudgetCategory({
        eventId: selectedEventId,
        categoryName: newCat.categoryName,
        allocatedAmount: newCat.allocatedAmount,
        notes: newCat.notes
      });
      if (res.data?.success) {
        toast.success('Budget category allocated successfully');
        setShowAddCatModal(false);
        setNewCat({ categoryName: '', allocatedAmount: '', notes: '' });
        fetchBudgetDetails(selectedEventId);
      }
    } catch (err) {
      toast.error('Failed to add category');
    } finally {
      setAddingCat(false);
    }
  };

  const event = budgetData?.event || {};
  const budget = budgetData?.budget || {};
  const categories = budgetData?.categories || [];

  const totalAllocated = categories.reduce((sum, c) => sum + parseFloat(c.allocated_amount || 0), 0);
  const totalSpent = categories.reduce((sum, c) => sum + parseFloat(c.spent_amount || 0), 0);
  const remainingBudget = Math.max(0, parseFloat(event.estimated_budget || 0) - totalSpent);
  const overallUtilization = event.estimated_budget > 0 ? Math.round((totalSpent / event.estimated_budget) * 100) : 0;

  return (
    <div>
      {/* Event Selector & Top Stats */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800' }}>Event Budget Management</h4>
          <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Allocated cost centers, real-time spending, utilization rates & overspending alerts.
          </p>
        </div>

        <div className="ea-budgets-toolbar">
          <select
            className="ea-form-control"
            style={{ fontWeight: '700', flex: '1 1 220px', minWidth: '0' }}
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.name} (₹{parseFloat(ev.estimated_budget).toLocaleString('en-IN')})
              </option>
            ))}
          </select>

          <div className="ea-budgets-toolbar-btns">
            <button onClick={() => fetchBudgetDetails(selectedEventId)} className="ea-btn ea-btn-secondary" title="Refresh">
              <FiRefreshCw />
            </button>
            <button onClick={() => setShowAddCatModal(true)} className="ea-btn ea-btn-primary">
              <FiPlus /> Add Budget Category
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards for Selected Event */}
      <div className="ea-kpi-grid">
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon indigo"><FiDollarSign /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Estimated Total Budget</div>
            <div className="ea-kpi-value">₹{parseFloat(event.estimated_budget || 0).toLocaleString('en-IN')}</div>
            <div className="ea-kpi-sub">Approved event allocation</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon rose"><FiLayers /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Actual Approved Spent</div>
            <div className="ea-kpi-value" style={{ color: '#dc2626' }}>
              ₹{totalSpent.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">{categories.length} category cost centers</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon emerald"><FiCheckCircle /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Remaining Headroom</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{remainingBudget.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Unspent balance</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon purple"><FiPieChart /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Budget Utilization</div>
            <div className="ea-kpi-value">{overallUtilization}%</div>
            <div className="ea-kpi-sub">
              {overallUtilization > 90 ? (
                <span style={{ color: '#dc2626', fontWeight: '700' }}>⚠️ Close to Limit</span>
              ) : (
                'Healthy spend velocity'
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Budget Categories Table */}
      <div className="ea-card">
        <div className="ea-card-header">
          <h5>📑 Itemized Budget Categories ({categories.length})</h5>
          <span className="ea-badge ea-badge-info">Target: {event.name}</span>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Budget Category</th>
                <th>Allocated Amount</th>
                <th>Actual Spent</th>
                <th>Remaining</th>
                <th>Utilization</th>
                <th>Status / Alert</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#6366f1' }} />
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No budget categories defined yet. Click "Add Budget Category" above!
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
                          <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '2px' }}>{cat.notes}</div>
                        )}
                      </td>
                      <td style={{ fontWeight: '700' }}>₹{alloc.toLocaleString('en-IN')}</td>
                      <td style={{ color: isOver ? '#ef4444' : '#1e293b', fontWeight: '700' }}>
                        ₹{spent.toLocaleString('en-IN')}
                      </td>
                      <td style={{ color: isOver ? '#ef4444' : '#059669', fontWeight: '700' }}>
                        {isOver ? `-₹${(spent - alloc).toLocaleString('en-IN')}` : `₹${rem.toLocaleString('en-IN')}`}
                      </td>
                      <td style={{ minWidth: '130px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', marginBottom: '3px' }}>
                          <span>{util}%</span>
                        </div>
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
                          <span className="ea-badge ea-badge-danger">
                            <FiAlertTriangle /> Overspent!
                          </span>
                        ) : util >= 80 ? (
                          <span className="ea-badge ea-badge-warning">80%+ Utilized</span>
                        ) : (
                          <span className="ea-badge ea-badge-success">Within Budget</span>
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

      {/* Modal: Add Budget Category */}
      {showAddCatModal && (
        <div className="ea-modal-backdrop" onClick={() => setShowAddCatModal(false)}>
          <div className="ea-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ea-modal-header">
              <h4>Add Budget Category</h4>
              <button
                onClick={() => setShowAddCatModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleAddCategorySubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>
              <div className="ea-modal-body" style={{ flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
                <div className="ea-form-group">
                  <label className="ea-form-label">Category Name *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. Venue & Audio Setup, Food & Catering, Prizes"
                    value={newCat.categoryName}
                    onChange={(e) => setNewCat({ ...newCat, categoryName: e.target.value })}
                    required
                  />
                </div>

                <div className="ea-form-group">
                  <label className="ea-form-label">Allocated Amount (₹) *</label>
                  <input
                    type="number"
                    className="ea-form-control"
                    placeholder="75000"
                    value={newCat.allocatedAmount}
                    onChange={(e) => setNewCat({ ...newCat, allocatedAmount: e.target.value })}
                    required
                  />
                </div>

                <div className="ea-form-group">
                  <label className="ea-form-label">Notes & Constraints</label>
                  <textarea
                    className="ea-form-control"
                    rows="2"
                    placeholder="e.g. Includes security deposit and audio engineering package"
                    value={newCat.notes}
                    onChange={(e) => setNewCat({ ...newCat, notes: e.target.value })}
                  />
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowAddCatModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-primary"
                  disabled={addingCat}
                >
                  {addingCat ? 'Allocating...' : 'Allocate Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
