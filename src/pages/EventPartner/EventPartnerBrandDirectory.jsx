import React, { useState, useEffect } from 'react';
import {
  FiAward, FiPlus, FiPhone, FiMail, FiSearch, FiRefreshCw,
  FiUploadCloud, FiCheckCircle, FiCalendar, FiPieChart, FiDollarSign
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { eventService } from '../../services/eventMgmtService';
import '../EventAdmin/EventAdmin.css';

export default function EventPartnerBrandDirectory() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [logoPreview, setLogoPreview] = useState('');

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
      const res = await eventService.partnerGetAllBrandSponsors({ search });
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
      const res = await eventService.partnerCreateBrandSponsor(formData);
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

  const activeSpotlightBrand = selectedBrandFilter !== 'ALL'
    ? brands.find(b => String(b.id) === String(selectedBrandFilter))
    : null;

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800', fontSize: '1.4rem', color: '#0f172a' }}>
            🏢 Partner Brand Directory & Sponsorships
          </h4>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.88rem' }}>
            Browse registered brands, check total paid amounts, and view event budget utilizations.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button onClick={fetchBrands} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw />
          </button>
          <Link to="/eventpartners/sponsorships" className="ea-btn ea-btn-secondary" title="View Event Sponsorships">
            <FiAward /> Event Sponsorships
          </Link>
          <button onClick={() => setShowAddModal(true)} className="ea-btn ea-btn-primary" style={{ background: '#059669' }}>
            <FiPlus /> Add Brand Sponsor
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="ea-kpi-grid" style={{ marginBottom: '20px' }}>
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon emerald"><FiAward /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Registered Brand Partners</div>
            <div className="ea-kpi-value">{brands.length} Brands</div>
            <div className="ea-kpi-sub">Master directory</div>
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
          <div className="ea-kpi-icon indigo"><FiCheckCircle /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Total Sponsorship Collected</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{totalPaid.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Verified collections</div>
          </div>
        </div>
      </div>

      {/* Sponsor Filter Bar */}
      <div className="ea-card" style={{ marginBottom: '20px' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.88rem', fontWeight: '800', color: '#0f172a' }}>
                🔍 Quick Sponsor Filter:
              </span>
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                Filter by sponsor to see total paid amounts and event expenses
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
                whiteSpace: 'nowrap'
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
                    background: isSelected ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)' : '#f8fafc',
                    color: isSelected ? '#ffffff' : '#1e293b',
                    border: isSelected ? '1px solid #047857' : '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '6px 14px',
                    fontSize: '0.82rem',
                    fontWeight: isSelected ? '800' : '600',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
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

        {/* Selected Sponsor Financial Spotlight Banner */}
        {activeSpotlightBrand && (
          <div style={{ padding: '20px', background: 'linear-gradient(135deg, #f8fafc 0%, #ecfdf5 100%)', borderTop: '1px solid #d1fae5' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '900',
                  fontSize: '1.4rem'
                }}>
                  {activeSpotlightBrand.brand_name.charAt(0)}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h4 style={{ margin: 0, fontWeight: '800', color: '#0f172a', fontSize: '1.2rem' }}>
                      {activeSpotlightBrand.brand_name}
                    </h4>
                    <span className="ea-badge ea-badge-success">{activeSpotlightBrand.category || 'Food & Beverage'}</span>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#475569', marginTop: '3px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                    <span>👤 Owner / MD: <strong>{activeSpotlightBrand.owner_name}</strong></span>
                    <span>📞 Phone: <strong>{activeSpotlightBrand.phone}</strong></span>
                  </div>
                </div>
              </div>

              <div style={{
                background: '#ffffff',
                padding: '12px 18px',
                borderRadius: '12px',
                border: '1.5px solid #10b981',
                textAlign: 'right'
              }}>
                <div style={{ fontSize: '0.74rem', fontWeight: '800', color: '#059669', textTransform: 'uppercase' }}>
                  Total Paid by {activeSpotlightBrand.brand_name}
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '900', color: '#047857' }}>
                  ₹{parseFloat(activeSpotlightBrand.total_paid || 0).toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                  Pledged: ₹{parseFloat(activeSpotlightBrand.total_agreed || 0).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Breakdown of Events Sponsored */}
            <h5 style={{ margin: '0 0 12px 0', fontWeight: '800', color: '#1e293b', fontSize: '0.95rem' }}>
              🎪 Events Sponsored & Budget Utilization:
            </h5>

            {(!activeSpotlightBrand.sponsored_events || activeSpotlightBrand.sponsored_events.length === 0) ? (
              <div style={{ background: '#ffffff', padding: '20px', borderRadius: '10px', textAlign: 'center', color: '#64748b', border: '1px dashed #cbd5e1' }}>
                No events linked yet for this sponsor.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '12px' }}>
                {activeSpotlightBrand.sponsored_events.map((evItem) => {
                  const percentSpent = evItem.eventBudget > 0
                    ? Math.min(100, Math.round((evItem.eventExpenses / evItem.eventBudget) * 100))
                    : 0;

                  return (
                    <div key={evItem.sponsorshipId} style={{ background: '#ffffff', border: '1px solid #d1fae5', borderRadius: '10px', padding: '14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>🎪 {evItem.eventName}</strong>
                        <span className={`ea-badge ${evItem.paymentStatus === 'FULLY_PAID' ? 'ea-badge-success' : 'ea-badge-warning'}`}>
                          {evItem.paymentStatus}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#475569', marginBottom: '8px' }}>
                        <div>Sponsor Paid: <strong style={{ color: '#059669' }}>₹{evItem.amountReceived.toLocaleString('en-IN')}</strong> of ₹{evItem.agreedAmount.toLocaleString('en-IN')}</div>
                        <div>Total Event Budget: <strong>₹{evItem.eventBudget.toLocaleString('en-IN')}</strong></div>
                        <div>Actual Expenses Spent: <strong style={{ color: '#e11d48' }}>₹{evItem.eventExpenses.toLocaleString('en-IN')}</strong></div>
                        <div>Remaining Budget: <strong style={{ color: '#059669' }}>₹{evItem.eventRemainingBudget.toLocaleString('en-IN')}</strong></div>
                      </div>

                      <div style={{ width: '100%', height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${percentSpent}%`, height: '100%', background: percentSpent > 80 ? '#ef4444' : '#10b981' }} />
                      </div>
                      <div style={{ textAlign: 'right', fontSize: '0.7rem', color: '#64748b', marginTop: '4px' }}>
                        {percentSpent}% budget spent
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Brands Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
          <FiRefreshCw className="ea-spin" style={{ fontSize: '2rem', color: '#10b981', marginBottom: '10px' }} />
          <p>Loading Brand Directory...</p>
        </div>
      ) : filteredBrands.length === 0 ? (
        <div className="ea-card" style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
          <FiAward style={{ fontSize: '3rem', color: '#cbd5e1', marginBottom: '12px' }} />
          <h5>No brand sponsors found</h5>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {filteredBrands.map((b) => (
            <div key={b.id} className="ea-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  {b.logo_url ? (
                    <img src={b.logo_url} alt={b.brand_name} style={{ width: '50px', height: '50px', borderRadius: '10px', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '50px', height: '50px', borderRadius: '10px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '1.2rem' }}>
                      {b.brand_name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h5 style={{ margin: 0, fontWeight: '800', fontSize: '1rem', color: '#0f172a' }}>{b.brand_name}</h5>
                    <span className="ea-badge ea-badge-success">{b.category || 'Food & Beverage'}</span>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', fontSize: '0.82rem', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ color: '#64748b' }}>👤 Owner:</span>
                    <strong>{b.owner_name}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>📞 Phone:</span>
                    <a href={`tel:${b.phone}`} style={{ color: '#059669', fontWeight: '700' }}>{b.phone}</a>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', padding: '8px 0', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', textAlign: 'center', fontSize: '0.82rem' }}>
                  <div>
                    <div style={{ color: '#64748b', fontSize: '0.7rem' }}>EVENTS</div>
                    <strong>{b.events_sponsored_count || 0}</strong>
                  </div>
                  <div>
                    <div style={{ color: '#64748b', fontSize: '0.7rem' }}>TOTAL PAID</div>
                    <strong style={{ color: '#059669' }}>₹{parseFloat(b.total_paid || 0).toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between' }}>
                <button
                  type="button"
                  onClick={() => setSelectedBrandFilter(String(b.id))}
                  className="ea-btn ea-btn-secondary ea-btn-sm"
                  style={{ fontSize: '0.76rem' }}
                >
                  <FiPieChart /> Inspect
                </button>
                <Link to="/eventpartners/sponsorships" className="ea-btn ea-btn-secondary ea-btn-sm" style={{ fontSize: '0.76rem' }}>
                  <FiAward /> Assign
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Add Brand Sponsor */}
      {showAddModal && (
        <div className="ea-modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="ea-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="ea-modal-header">
              <h4 style={{ margin: 0 }}>Register New Brand Sponsor</h4>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>&times;</button>
            </div>
            <form onSubmit={handleCreateBrand}>
              <div className="ea-modal-body">
                <div className="ea-form-group">
                  <label className="ea-form-label">🏢 Brand Name *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. SVS Foods / Sri Krishna Sweets"
                    value={formData.brandName}
                    onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                    required
                  />
                </div>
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
                <div className="ea-form-group">
                  <label className="ea-form-label">🖼️ Optional Brand Image</label>
                  <input type="file" accept="image/*" className="ea-form-control" onChange={handleImageFileChange} />
                </div>
              </div>
              <div className="ea-modal-footer">
                <button type="button" onClick={() => setShowAddModal(false)} className="ea-btn ea-btn-secondary">Cancel</button>
                <button type="submit" className="ea-btn ea-btn-primary" style={{ background: '#059669' }} disabled={saving}>
                  {saving ? 'Registering...' : 'Register Brand'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
