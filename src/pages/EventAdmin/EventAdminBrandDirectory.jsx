import React, { useState, useEffect } from 'react';
import {
  FiAward, FiPlus, FiPhone, FiMail, FiSearch, FiRefreshCw,
  FiExternalLink, FiUploadCloud, FiTrash2, FiEdit2, FiCheckCircle,
  FiCalendar, FiDollarSign, FiClock, FiActivity, FiPieChart, FiAlertTriangle
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminBrandDirectory() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [logoPreview, setLogoPreview] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, name }
  const [deleting, setDeleting] = useState(false);

  // Form State: single Brand Name only (no duplicate company name)
  const [formData, setFormData] = useState({
    brandName: '',
    ownerName: '',
    phone: '',
    email: '',
    category: 'Food & Beverage',
    logoUrl: '',
    notes: ''
  });

  const fetchBrands = async () => {
    try {
      setLoading(true);
      const res = await eventService.getAllBrandSponsors({ search });
      if (res.data?.success) {
        setBrands(res.data.brands);
      }
    } catch (err) {
      toast.error('Failed to load brand directory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be under 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      setLogoPreview(base64String);
      setFormData(prev => ({ ...prev, logoUrl: base64String }));
      toast.success('Optional brand image attached!');
    };
    reader.readAsDataURL(file);
  };

  const handleCreateBrand = async (e) => {
    e.preventDefault();
    if (!formData.brandName.trim()) {
      toast.error('Brand Name is required');
      return;
    }
    if (!formData.ownerName.trim()) {
      toast.error('Owner Name is required');
      return;
    }
    if (!formData.phone.trim()) {
      toast.error('Phone Number is required');
      return;
    }

    try {
      setSaving(true);
      const res = await eventService.createBrandSponsor(formData);
      if (res.data?.success) {
        toast.success(`Brand "${formData.brandName}" registered successfully!`);
        setShowAddModal(false);
        setFormData({
          brandName: '',
          ownerName: '',
          phone: '',
          email: '',
          category: 'Food & Beverage',
          logoUrl: '',
          notes: ''
        });
        setLogoPreview('');
        fetchBrands();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register brand sponsor');
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteBrand = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      const res = await eventService.deleteBrandSponsor(deleteTarget.id);
      if (res.data?.success) {
        toast.success(`Brand "${deleteTarget.name}" removed successfully`);
        setDeleteTarget(null);
        if (selectedBrandFilter === String(deleteTarget.id)) {
          setSelectedBrandFilter('ALL');
        }
        fetchBrands();
      }
    } catch (err) {
      toast.error('Failed to delete brand sponsor');
    } finally {
      setDeleting(false);
    }
  };

  const filteredBrands = brands.filter((b) => {
    if (selectedBrandFilter !== 'ALL' && String(b.id) !== String(selectedBrandFilter)) {
      return false;
    }
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      b.brand_name?.toLowerCase().includes(term) ||
      b.owner_name?.toLowerCase().includes(term) ||
      b.phone?.includes(term) ||
      b.category?.toLowerCase().includes(term)
    );
  });

  const totalAgreed = brands.reduce((sum, b) => sum + parseFloat(b.total_agreed || 0), 0);
  const totalPaid = brands.reduce((sum, b) => sum + parseFloat(b.total_paid || 0), 0);

  // Selected brand object for deep drilldown
  const activeSpotlightBrand = selectedBrandFilter !== 'ALL'
    ? brands.find(b => String(b.id) === String(selectedBrandFilter))
    : null;

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800', fontSize: '1.4rem', color: '#0f172a' }}>
            🏢 Brand Sponsors Directory
          </h4>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.88rem' }}>
            Direct brand access: filter sponsors, inspect event spend breakdowns, and track total paid sponsorships.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button onClick={fetchBrands} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw />
          </button>
          <Link to="/eventadmin/sponsorships" className="ea-btn ea-btn-secondary" title="View Event Sponsorships">
            <FiAward /> Event Sponsorships
          </Link>
          <button onClick={() => setShowAddModal(true)} className="ea-btn ea-btn-primary">
            <FiPlus /> Add Brand Sponsor
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="ea-kpi-grid" style={{ marginBottom: '20px' }}>
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon indigo"><FiAward /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Registered Brand Partners</div>
            <div className="ea-kpi-value">{brands.length} Brands</div>
            <div className="ea-kpi-sub">Centralized master database</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon purple"><FiCalendar /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Sponsorships Pledged</div>
            <div className="ea-kpi-value">₹{totalAgreed.toLocaleString('en-IN')}</div>
            <div className="ea-kpi-sub">Across all company events</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon emerald"><FiCheckCircle /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Sponsorship Collected</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{totalPaid.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Actual bank & UPI settlements</div>
          </div>
        </div>
      </div>

      {/* Easy-to-Access Sponsor Filter Bar */}
      <div className="ea-card" style={{ marginBottom: '20px' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.88rem', fontWeight: '800', color: '#0f172a' }}>
                🔍 Easy-to-Access Sponsor Filter:
              </span>
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                Select a sponsor to see total paid amounts and how event budgets are spent
              </span>
            </div>

            <div style={{ position: 'relative', width: '260px' }}>
              <FiSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search brand, owner, phone..."
                className="ea-form-control"
                style={{ paddingLeft: '34px', paddingRight: '10px', paddingTop: '7px', paddingBottom: '7px', fontSize: '0.82rem' }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Quick Filter Pills Row */}
          <div className="ea-filter-scroll-row" style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            <button
              type="button"
              onClick={() => setSelectedBrandFilter('ALL')}
              style={{
                background: selectedBrandFilter === 'ALL' ? '#0f172a' : '#f8fafc',
                color: selectedBrandFilter === 'ALL' ? '#ffffff' : '#334155',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: '6px 14px',
                fontSize: '0.82rem',
                fontWeight: '700',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease'
              }}
            >
              🏢 All Sponsors ({brands.length})
            </button>

            {brands.map((b) => {
              const isSelected = String(selectedBrandFilter) === String(b.id);
              const paid = parseFloat(b.total_paid || 0);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBrandFilter(isSelected ? 'ALL' : String(b.id))}
                  style={{
                    background: isSelected ? 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)' : '#f8fafc',
                    color: isSelected ? '#ffffff' : '#1e293b',
                    border: isSelected ? '1px solid #4338ca' : '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '6px 14px',
                    fontSize: '0.82rem',
                    fontWeight: isSelected ? '800' : '600',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: isSelected ? '0 2px 8px rgba(79, 70, 229, 0.25)' : 'none',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span>{b.brand_name}</span>
                  {paid > 0 && (
                    <span style={{
                      background: isSelected ? 'rgba(255,255,255,0.25)' : '#ecfdf5',
                      color: isSelected ? '#ffffff' : '#047857',
                      padding: '2px 6px',
                      borderRadius: '5px',
                      fontSize: '0.72rem',
                      fontWeight: '700'
                    }}>
                      ₹{paid.toLocaleString('en-IN')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Sponsor Financial & Event Spend Spotlight Banner */}
        {activeSpotlightBrand && (
          <div style={{ padding: '20px', background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)', borderTop: '1px solid #e0e7ff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '900',
                  fontSize: '1.4rem',
                  boxShadow: '0 4px 12px rgba(79, 70, 229, 0.25)'
                }}>
                  {activeSpotlightBrand.brand_name.charAt(0)}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h4 style={{ margin: 0, fontWeight: '800', color: '#0f172a', fontSize: '1.25rem' }}>
                      {activeSpotlightBrand.brand_name}
                    </h4>
                    <span className="ea-badge ea-badge-indigo">{activeSpotlightBrand.category || 'Food & Beverage'}</span>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#475569', marginTop: '3px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                    <span>👤 Owner / MD: <strong>{activeSpotlightBrand.owner_name}</strong></span>
                    <span>📞 Phone: <strong>{activeSpotlightBrand.phone}</strong></span>
                    {activeSpotlightBrand.email && <span>✉️ {activeSpotlightBrand.email}</span>}
                  </div>
                </div>
              </div>

              {/* Total Paid Amount Highlight */}
              <div style={{
                background: '#ffffff',
                padding: '12px 18px',
                borderRadius: '12px',
                border: '1.5px solid #10b981',
                boxShadow: '0 2px 8px rgba(16, 185, 129, 0.1)',
                textAlign: 'right'
              }}>
                <div style={{ fontSize: '0.74rem', fontWeight: '800', color: '#059669', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Total Paid by {activeSpotlightBrand.brand_name}
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '900', color: '#047857' }}>
                  ₹{parseFloat(activeSpotlightBrand.total_paid || 0).toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                  Pledged: ₹{parseFloat(activeSpotlightBrand.total_agreed || 0).toLocaleString('en-IN')} Across All Events
                </div>
              </div>
            </div>

            {/* Breakdown of Events Sponsored by this brand */}
            <h5 style={{ margin: '0 0 12px 0', fontWeight: '800', color: '#1e293b', fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FiCalendar style={{ color: '#4f46e5' }} /> Events Sponsored & How Event Budgets Are Spent:
            </h5>

            {(!activeSpotlightBrand.sponsored_events || activeSpotlightBrand.sponsored_events.length === 0) ? (
              <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', textAlign: 'center', border: '1px dashed #cbd5e1', color: '#64748b' }}>
                <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem' }}>
                  {activeSpotlightBrand.brand_name} has not been assigned to an event yet.
                </p>
                <Link to="/eventadmin/sponsorships" className="ea-btn ea-btn-primary ea-btn-sm">
                  <FiPlus /> Assign {activeSpotlightBrand.brand_name} to an Event
                </Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
                {activeSpotlightBrand.sponsored_events.map((evItem) => {
                  const percentSpent = evItem.eventBudget > 0
                    ? Math.min(100, Math.round((evItem.eventExpenses / evItem.eventBudget) * 100))
                    : 0;

                  return (
                    <div
                      key={evItem.sponsorshipId}
                      style={{
                        background: '#ffffff',
                        border: '1px solid #cbd5e1',
                        borderRadius: '12px',
                        padding: '16px',
                        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.05)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                        <div>
                          <strong style={{ fontSize: '1rem', color: '#0f172a', display: 'block' }}>
                            🎪 {evItem.eventName}
                          </strong>
                          <span style={{ fontSize: '0.76rem', color: '#64748b' }}>
                            {evItem.eventCategory} • {evItem.eventDate}
                          </span>
                        </div>
                        <span className={`ea-badge ${evItem.paymentStatus === 'FULLY_PAID' ? 'ea-badge-success' : 'ea-badge-warning'}`}>
                          {evItem.paymentStatus}
                        </span>
                      </div>

                      {/* Sponsor Contribution for this event */}
                      <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', marginBottom: '12px', fontSize: '0.82rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span style={{ color: '#64748b' }}>Sponsor Contribution Paid:</span>
                          <strong style={{ color: '#059669' }}>₹{evItem.amountReceived.toLocaleString('en-IN')}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#64748b' }}>Pledged Package Amount:</span>
                          <strong>₹{evItem.agreedAmount.toLocaleString('en-IN')}</strong>
                        </div>
                      </div>

                      {/* Event Budget & Spent Details */}
                      <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '10px', fontSize: '0.82rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span style={{ color: '#64748b' }}>Total Event Estimated Budget:</span>
                          <strong style={{ color: '#0f172a' }}>₹{evItem.eventBudget.toLocaleString('en-IN')}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span style={{ color: '#64748b' }}>Total Expenses Spent:</span>
                          <strong style={{ color: '#e11d48' }}>₹{evItem.eventExpenses.toLocaleString('en-IN')}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <span style={{ color: '#64748b' }}>Remaining Event Budget:</span>
                          <strong style={{ color: '#059669', fontSize: '0.9rem' }}>
                            ₹{evItem.eventRemainingBudget.toLocaleString('en-IN')}
                          </strong>
                        </div>

                        {/* Progress Bar */}
                        <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden', marginBottom: '10px' }}>
                          <div
                            style={{
                              width: `${percentSpent}%`,
                              height: '100%',
                              background: percentSpent > 85 ? '#ef4444' : percentSpent > 50 ? '#f59e0b' : '#10b981',
                              transition: 'width 0.3s ease'
                            }}
                          />
                        </div>
                        <div style={{ textAlign: 'right', fontSize: '0.72rem', color: '#64748b', marginBottom: '8px' }}>
                          {percentSpent}% of total event budget spent
                        </div>

                        {/* Recent Expenses Breakdown */}
                        {evItem.recentExpenses && evItem.recentExpenses.length > 0 && (
                          <div style={{ background: '#faf5ff', padding: '8px 10px', borderRadius: '6px', fontSize: '0.76rem' }}>
                            <span style={{ fontWeight: '700', color: '#7e22ce', display: 'block', marginBottom: '4px' }}>
                              Recent Spends for {evItem.eventName}:
                            </span>
                            {evItem.recentExpenses.map((exp) => (
                              <div key={exp.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px', color: '#4a044e' }}>
                                <span>• {exp.expense_title}</span>
                                <strong>₹{parseFloat(exp.amount).toLocaleString('en-IN')}</strong>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Brands Cards Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
          <FiRefreshCw className="ea-spin" style={{ fontSize: '2rem', color: '#6366f1', marginBottom: '10px' }} />
          <p>Loading Brand Directory...</p>
        </div>
      ) : filteredBrands.length === 0 ? (
        <div className="ea-card" style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
          <FiAward style={{ fontSize: '3rem', color: '#cbd5e1', marginBottom: '12px' }} />
          <h5>No brand sponsors found</h5>
          <p style={{ fontSize: '0.88rem' }}>Click "+ Add Brand Sponsor" above to register your first brand partner.</p>
          <button onClick={() => setShowAddModal(true)} className="ea-btn ea-btn-primary" style={{ margin: '14px auto 0' }}>
            <FiPlus /> Add Brand Sponsor
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '18px' }}>
          {filteredBrands.map((b) => (
            <div
              key={b.id}
              className="ea-card"
              style={{
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: selectedBrandFilter === String(b.id) ? '2px solid #6366f1' : '1px solid #e2e8f0',
                borderRadius: '14px',
                position: 'relative',
                boxShadow: selectedBrandFilter === String(b.id) ? '0 6px 16px rgba(99, 102, 241, 0.15)' : 'none'
              }}
            >
              <div>
                {/* Brand Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                  {b.logo_url ? (
                    <img
                      src={b.logo_url}
                      alt={b.brand_name}
                      style={{ width: '54px', height: '54px', borderRadius: '12px', objectFit: 'cover', border: '1px solid #e2e8f0' }}
                    />
                  ) : (
                    <div style={{
                      width: '54px',
                      height: '54px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '800',
                      fontSize: '1.3rem'
                    }}>
                      {b.brand_name?.charAt(0) || 'B'}
                    </div>
                  )}

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h5 style={{ margin: 0, fontWeight: '800', fontSize: '1.05rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {b.brand_name}
                    </h5>
                    <span className="ea-badge ea-badge-indigo" style={{ marginTop: '4px' }}>
                      {b.category || 'Food & Beverage'}
                    </span>
                  </div>
                </div>

                {/* Owner & Phone Details */}
                <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', marginBottom: '14px', fontSize: '0.84rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ color: '#64748b' }}>👤 Owner / MD:</span>
                    <strong style={{ color: '#0f172a' }}>{b.owner_name}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ color: '#64748b' }}>📞 Phone:</span>
                    <a href={`tel:${b.phone}`} style={{ color: '#4f46e5', fontWeight: '700', textDecoration: 'none' }}>
                      {b.phone}
                    </a>
                  </div>
                  {b.email && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748b' }}>✉️ Email:</span>
                      <span style={{ color: '#334155' }}>{b.email}</span>
                    </div>
                  )}
                </div>

                {/* Event Sponsorship Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', padding: '10px 0', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', marginBottom: '14px', textAlign: 'center' }}>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Events</div>
                    <strong style={{ color: '#0f172a', fontSize: '0.95rem' }}>{b.events_sponsored_count || 0} Events</strong>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Total Paid</div>
                    <strong style={{ color: '#059669', fontSize: '0.95rem' }}>₹{parseFloat(b.total_paid || 0).toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Assign & Sleek Delete */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setSelectedBrandFilter(String(b.id))}
                  className="ea-btn ea-btn-secondary ea-btn-sm"
                  style={{
                    fontSize: '0.78rem',
                    background: selectedBrandFilter === String(b.id) ? '#4f46e5' : '#ffffff',
                    color: selectedBrandFilter === String(b.id) ? '#ffffff' : '#334155'
                  }}
                >
                  <FiPieChart /> {selectedBrandFilter === String(b.id) ? 'Spotlight Active' : 'Inspect Spend'}
                </button>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <Link
                    to="/eventadmin/sponsorships"
                    className="ea-btn ea-btn-secondary ea-btn-sm"
                    style={{ fontSize: '0.78rem' }}
                  >
                    <FiAward /> Assign
                  </Link>

                  {/* Sleek Modern Delete Button */}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ id: b.id, name: b.brand_name })}
                    className="ea-btn-delete-sleek"
                    title={`Delete ${b.brand_name}`}
                  >
                    <FiTrash2 /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Add Brand Sponsor (Brand Name only, optional logo) */}
      {showAddModal && (
        <div className="ea-modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="ea-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="ea-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#e0e7ff', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FiAward style={{ fontSize: '1.2rem' }} />
                </div>
                <div>
                  <h4 style={{ margin: 0 }}>Add New Brand Sponsor</h4>
                  <span style={{ fontSize: '0.76rem', color: '#64748b' }}>Enter Brand Name, Owner & Phone Number</span>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateBrand}>
              <div className="ea-modal-body">
                {/* Brand Name * (Single field - no separate company name!) */}
                <div className="ea-form-group">
                  <label className="ea-form-label">🏢 Brand Name *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. SVS Foods / Sri Krishna Sweets / Aachi Masala"
                    value={formData.brandName}
                    onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                    required
                  />
                </div>

                {/* Owner Name * and Phone Number * in 2 columns */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="ea-form-group">
                    <label className="ea-form-label">👤 Owner Name *</label>
                    <input
                      type="text"
                      className="ea-form-control"
                      placeholder="e.g. V. Shanmugam"
                      value={formData.ownerName}
                      onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">📞 Phone Number *</label>
                    <input
                      type="tel"
                      className="ea-form-control"
                      placeholder="+91 98400 12345"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Category & Email */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Category / Industry</label>
                    <select
                      className="ea-form-control"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option value="Food & Beverage">Food & Beverage</option>
                      <option value="Traditional Sweets">Traditional Sweets</option>
                      <option value="Spices & FMCG">Spices & FMCG</option>
                      <option value="Agro & Organic">Agro & Organic</option>
                      <option value="Apparel & Jewelry">Apparel & Jewelry</option>
                      <option value="Corporate & Tech">Corporate & Tech</option>
                      <option value="Sports & Fitness">Sports & Fitness</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Email (Optional)</label>
                    <input
                      type="email"
                      className="ea-form-control"
                      placeholder="sponsor@brand.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>

                {/* Optional Image Upload */}
                <div className="ea-form-group">
                  <label className="ea-form-label">🖼️ Optional Brand Logo / Image</label>
                  <div style={{
                    border: '1.5px dashed #cbd5e1',
                    borderRadius: '10px',
                    padding: '12px',
                    textAlign: 'center',
                    background: '#f8fafc',
                    cursor: 'pointer',
                    position: 'relative'
                  }}>
                    {logoPreview ? (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
                        <img
                          src={logoPreview}
                          alt="Preview"
                          style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover', border: '1px solid #cbd5e1' }}
                        />
                        <div style={{ textAlign: 'left' }}>
                          <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#059669', display: 'block' }}>
                            ✓ Image Attached
                          </span>
                          <span style={{ fontSize: '0.72rem', color: '#64748b' }}>Click to replace file</span>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div style={{ fontSize: '0.82rem', fontWeight: '600', color: '#475569' }}>
                          Optional: Click to select image (or leave empty for auto-monogram)
                        </div>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        opacity: 0,
                        cursor: 'pointer'
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="ea-modal-footer">
                <button type="button" onClick={() => setShowAddModal(false)} className="ea-btn ea-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="ea-btn ea-btn-primary" disabled={saving}>
                  {saving ? 'Registering...' : 'Register Brand Sponsor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sleek In-App Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="ea-modal-backdrop" onClick={() => setDeleteTarget(null)}>
          <div className="ea-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="ea-modal-header" style={{ borderBottomColor: '#ffe4e6' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#ffe4e6', color: '#e11d48', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FiAlertTriangle style={{ fontSize: '1.2rem' }} />
                </div>
                <h4 style={{ margin: 0, color: '#be123c', fontSize: '1.1rem' }}>Remove Brand Sponsor</h4>
              </div>
              <button
                onClick={() => setDeleteTarget(null)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748b' }}
              >
                &times;
              </button>
            </div>
            <div className="ea-modal-body" style={{ padding: '18px 20px', fontSize: '0.9rem', color: '#334155' }}>
              Are you sure you want to remove brand <strong>"{deleteTarget.name}"</strong> from the master directory?
            </div>
            <div className="ea-modal-footer" style={{ background: '#fff1f2' }}>
              <button
                type="button"
                className="ea-btn ea-btn-secondary"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ea-btn-delete-sleek"
                style={{ background: '#e11d48', color: '#ffffff', border: 'none', padding: '8px 16px' }}
                onClick={confirmDeleteBrand}
                disabled={deleting}
              >
                {deleting ? 'Removing...' : 'Yes, Remove Brand'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
