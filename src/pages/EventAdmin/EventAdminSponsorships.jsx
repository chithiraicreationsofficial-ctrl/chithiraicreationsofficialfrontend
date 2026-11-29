import React, { useState, useEffect } from 'react';
import {
  FiAward, FiPlus, FiCheckCircle, FiClock, FiDollarSign,
  FiFileText, FiPhone, FiMail, FiRefreshCw, FiExternalLink,
  FiBriefcase, FiUpload, FiUser, FiCheck, FiEye, FiTrash2,
  FiSearch, FiTrendingUp, FiActivity, FiMapPin, FiCalendar
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminSponsorships() {
  const [sponsors, setSponsors] = useState([]);
  const [events, setEvents] = useState([]);
  const [availableBrands, setAvailableBrands] = useState([]);
  const [selectedEventFilter, setSelectedEventFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [showQuickBrandModal, setShowQuickBrandModal] = useState(false);

  const [selectedSponsor, setSelectedSponsor] = useState(null);
  const [sponsorToDelete, setSponsorToDelete] = useState(null);
  const [saving, setSaving] = useState(false);

  // Quick Brand Modal State (Brand Name Only, Owner Name, Phone - NO IMAGES)
  const [quickBrandForm, setQuickBrandForm] = useState({
    brandName: '',
    ownerName: '',
    phone: '',
    email: '',
    category: 'Brand Sponsor',
    notes: ''
  });

  // New Sponsor Assignment Form (Select Brand from Dropdown)
  const [newSponsor, setNewSponsor] = useState({
    eventId: '',
    partnerId: 5,
    brandId: '',
    sponsorName: '',
    contactPerson: '',
    mobile: '',
    email: '',
    sponsorshipPackage: 'Title Sponsor',
    agreedAmount: '200000'
  });

  // Installment Payment Form
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Bank Transfer',
    transactionReference: '',
    proofDocumentUrl: ''
  });
  const [proofPreview, setProofPreview] = useState('');

  const fetchEventsList = async () => {
    try {
      const res = await eventService.getAllEvents();
      if (res.data?.success && res.data.events) {
        setEvents(res.data.events);
        if (res.data.events.length > 0 && !newSponsor.eventId) {
          setNewSponsor(prev => ({ ...prev, eventId: res.data.events[0].id }));
        }
      }
    } catch (err) {
      console.error('Failed to load events list', err);
    }
  };

  const fetchBrandsList = async () => {
    try {
      const res = await eventService.getAllBrandSponsors();
      if (res.data?.success && res.data.brands) {
        setAvailableBrands(res.data.brands);
        if (res.data.brands.length > 0 && !newSponsor.brandId) {
          selectBrandById(res.data.brands[0].id, res.data.brands);
        }
      }
    } catch (err) {
      console.error('Failed to load brand directory', err);
    }
  };

  const fetchSponsorships = async (eventIdFilter = selectedEventFilter) => {
    try {
      setLoading(true);
      const params = eventIdFilter && eventIdFilter !== 'ALL' ? { eventId: eventIdFilter } : {};
      const res = await eventService.getAllSponsorships(params);
      if (res.data?.success) {
        setSponsors(res.data.sponsors);
      }
    } catch (err) {
      toast.error('Failed to load sponsorships');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventsList();
    fetchBrandsList();
    fetchSponsorships('ALL');
  }, []);

  const selectBrandById = (brandId, brandsList = availableBrands) => {
    const brand = brandsList.find(b => String(b.id) === String(brandId));
    if (brand) {
      setNewSponsor(prev => ({
        ...prev,
        brandId: brand.id,
        sponsorName: brand.brand_name,
        contactPerson: brand.owner_name,
        mobile: brand.phone,
        email: brand.email || ''
      }));
    } else {
      setNewSponsor(prev => ({
        ...prev,
        brandId: '',
        sponsorName: '',
        contactPerson: '',
        mobile: '',
        email: ''
      }));
    }
  };

  const handleFilterChange = (eventId) => {
    setSelectedEventFilter(eventId);
    fetchSponsorships(eventId);
  };

  const handleOpenAddModal = () => {
    if (availableBrands.length > 0 && !newSponsor.brandId) {
      selectBrandById(availableBrands[0].id);
    }
    setShowAddModal(true);
  };

  // Handle Quick Add Brand Submit (Brand Name, Owner Name, Phone - NO IMAGES)
  const handleQuickBrandSubmit = async (e) => {
    e.preventDefault();
    if (!quickBrandForm.brandName || !quickBrandForm.ownerName || !quickBrandForm.phone) {
      toast.error('Brand Name, Owner Name, and Phone Number are required fields');
      return;
    }

    try {
      setSaving(true);
      const res = await eventService.createBrandSponsor(quickBrandForm);
      if (res.data?.success && res.data.brand) {
        toast.success(`Brand "${res.data.brand.brand_name}" registered!`);
        const updatedList = [res.data.brand, ...availableBrands];
        setAvailableBrands(updatedList);
        selectBrandById(res.data.brand.id, updatedList);
        setShowQuickBrandModal(false);
        setQuickBrandForm({
          brandName: '',
          ownerName: '',
          phone: '',
          email: '',
          category: 'Brand Sponsor',
          notes: ''
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register brand sponsor');
    } finally {
      setSaving(false);
    }
  };

  // Handle Add Sponsor Submit
  const handleAddSponsorSubmit = async (e) => {
    e.preventDefault();
    if (!newSponsor.sponsorName || !newSponsor.agreedAmount || parseFloat(newSponsor.agreedAmount) <= 0) {
      toast.error('Please select a brand and enter a valid agreed amount');
      return;
    }

    try {
      setSaving(true);
      const res = await eventService.addSponsor({
        ...newSponsor,
        companyName: newSponsor.sponsorName // Keep aligned with brand name only
      });
      if (res.data?.success) {
        toast.success('Sponsor successfully assigned to event!');
        setShowAddModal(false);
        fetchSponsorships(selectedEventFilter);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add sponsor');
    } finally {
      setSaving(false);
    }
  };

  // Open Installment Modal
  const handleOpenPaymentModal = (sponsor) => {
    setSelectedSponsor(sponsor);
    setProofPreview('');
    setPaymentForm({
      amount: sponsor.pending_amount || '',
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'Bank Transfer (NEFT/RTGS)',
      transactionReference: `TXN-REF-${Date.now().toString(36).toUpperCase()}`,
      proofDocumentUrl: ''
    });
    setShowPaymentModal(true);
  };

  // Handle Installment Submit
  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!paymentForm.amount || parseFloat(paymentForm.amount) <= 0) {
      toast.error('Please enter a valid installment amount');
      return;
    }

    try {
      setSaving(true);
      const res = await eventService.recordSponsorPayment({
        sponsorId: selectedSponsor.id,
        eventId: selectedSponsor.event_id,
        amount: parseFloat(paymentForm.amount),
        paymentDate: paymentForm.paymentDate,
        paymentMethod: paymentForm.paymentMethod,
        transactionReference: paymentForm.transactionReference,
        proofDocumentUrl: paymentForm.proofDocumentUrl
      });

      if (res.data?.success) {
        toast.success('Installment payment recorded & credited to event ledger!');
        setShowPaymentModal(false);
        fetchSponsorships(selectedEventFilter);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record installment');
    } finally {
      setSaving(false);
    }
  };

  // Open Sponsor View Modal
  const handleOpenViewModal = (sponsor) => {
    setSelectedSponsor(sponsor);
    setShowViewModal(true);
  };

  // Sleek Delete Sponsor
  const handleConfirmDeleteSponsor = async () => {
    if (!sponsorToDelete) return;
    try {
      setSaving(true);
      const res = await eventService.deleteSponsor(sponsorToDelete.id);
      if (res.data?.success) {
        toast.success(res.data.message || 'Sponsor deleted successfully');
        setShowDeleteConfirmModal(false);
        setSponsorToDelete(null);
        fetchSponsorships(selectedEventFilter);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete sponsor');
    } finally {
      setSaving(false);
    }
  };

  // Filter sponsors by search query
  const filteredSponsors = sponsors.filter(s => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.sponsor_name?.toLowerCase().includes(q) ||
      s.event_name?.toLowerCase().includes(q) ||
      s.partner_name?.toLowerCase().includes(q) ||
      s.sponsorship_package?.toLowerCase().includes(q)
    );
  });

  const totalAgreed = sponsors.reduce((acc, curr) => acc + parseFloat(curr.agreed_amount || 0), 0);
  const totalReceived = sponsors.reduce((acc, curr) => acc + parseFloat(curr.amount_received || 0), 0);
  const totalPending = sponsors.reduce((acc, curr) => acc + parseFloat(curr.pending_amount || 0), 0);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'FULLY_PAID':
        return <span className="ea-badge ea-badge-success"><FiCheckCircle /> Fully Paid</span>;
      case 'PARTIALLY_PAID':
        return <span className="ea-badge ea-badge-warning"><FiClock /> Partially Paid</span>;
      default:
        return <span className="ea-badge ea-badge-slate"><FiClock /> Pending</span>;
    }
  };

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800', letterSpacing: '-0.02em' }}>Sponsorships</h4>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Event sponsorship tracking, installments, and cross-event budget spend audit.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => fetchSponsorships(selectedEventFilter)}
            className="ea-btn ea-btn-secondary"
            title="Refresh"
          >
            <FiRefreshCw className={loading ? 'ea-spin' : ''} /> Refresh
          </button>

          <button
            onClick={handleOpenAddModal}
            className="ea-btn ea-btn-primary"
          >
            <FiPlus /> Add Sponsor
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="ea-kpi-grid" style={{ marginBottom: '20px' }}>
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon icon-indigo"><FiAward /></div>
          <div>
            <div className="ea-kpi-title">TOTAL AGREED SPONSORSHIPS</div>
            <div className="ea-kpi-value">₹{totalAgreed.toLocaleString('en-IN')}</div>
            <div className="ea-kpi-subtext">Across {sponsors.length} brand sponsors</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon icon-emerald"><FiCheckCircle /></div>
          <div>
            <div className="ea-kpi-title">TOTAL RECEIVED COLLECTIONS</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{totalReceived.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-subtext">
              {totalAgreed > 0 ? Math.round((totalReceived / totalAgreed) * 100) : 0}% collected into bank
            </div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon icon-amber"><FiClock /></div>
          <div>
            <div className="ea-kpi-title">OUTSTANDING RECEIVABLES</div>
            <div className="ea-kpi-value" style={{ color: totalPending > 0 ? '#d97706' : '#64748b' }}>
              ₹{totalPending.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-subtext">Installments awaiting collection</div>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="ea-card" style={{ marginBottom: '20px' }}>
        <div style={{ padding: '12px 16px', display: 'flex', gap: '12px', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
            {/* Quick Search */}
            <div style={{ position: 'relative', minWidth: '240px', flex: 1, maxWidth: '380px' }}>
              <FiSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                className="ea-form-control"
                placeholder="Search brand name, event, partner..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '36px', fontSize: '0.85rem' }}
              />
            </div>

            {/* Event Filter */}
            <select
              className="ea-form-control"
              style={{ width: 'auto', minWidth: '220px', fontSize: '0.85rem', fontWeight: '600' }}
              value={selectedEventFilter}
              onChange={(e) => handleFilterChange(e.target.value)}
            >
              <option value="ALL">🎪 All Events (Consolidated)</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  🎪 {ev.name} ({ev.category})
                </option>
              ))}
            </select>
          </div>

          <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: '600' }}>
            Showing {filteredSponsors.length} of {sponsors.length} sponsors
          </span>
        </div>
      </div>

      {/* Sponsors Table */}
      <div className="ea-card">
        <div className="ea-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h5 style={{ margin: 0, fontWeight: '700' }}>
            {selectedEventFilter === 'ALL' ? 'All Sponsorships & Installments' : 'Event Sponsorships & Installments'}
          </h5>
          <span className="ea-badge ea-badge-indigo">Sponsorships Master</span>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>SPONSOR BRAND</th>
                <th>EVENT & LEAD PARTNER</th>
                <th>PACKAGE</th>
                <th>AGREED AMOUNT</th>
                <th>RECEIVED</th>
                <th>PENDING</th>
                <th>STATUS</th>
                <th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#6366f1' }} />
                  </td>
                </tr>
              ) : filteredSponsors.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No brand sponsors found matching your criteria. Click "+ Add Sponsor to Event" above!
                  </td>
                </tr>
              ) : (
                filteredSponsors.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div>
                        <strong style={{ fontSize: '0.96rem', color: '#0f172a', display: 'block', fontWeight: '800' }}>
                          {s.sponsor_name}
                        </strong>
                        {(s.contact_person || s.owner_name) && (
                          <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>
                            Owner: {s.contact_person || s.owner_name} {s.mobile && `(${s.mobile})`}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#1e293b' }}>{s.event_name}</div>
                      <span style={{ fontSize: '0.74rem', color: '#6366f1', fontWeight: '600' }}>
                        Lead: {s.partner_name || 'Karthik Raja'} ({s.partner_code || 'PARTNER-05'})
                      </span>
                    </td>
                    <td>
                      <span className="ea-badge ea-badge-info">{s.sponsorship_package}</span>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.92rem' }}>
                        ₹{parseFloat(s.agreed_amount).toLocaleString('en-IN')}
                      </strong>
                    </td>
                    <td style={{ color: '#059669', fontWeight: '700', fontSize: '0.92rem' }}>
                      ₹{parseFloat(s.amount_received || 0).toLocaleString('en-IN')}
                    </td>
                    <td style={{ color: parseFloat(s.pending_amount) > 0 ? '#ef4444' : '#64748b', fontWeight: '700', fontSize: '0.92rem' }}>
                      ₹{parseFloat(s.pending_amount || 0).toLocaleString('en-IN')}
                    </td>
                    <td>{getStatusBadge(s.status)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center', justifyContent: 'flex-end' }}>
                        {/* 1. VIEW EVENT SPEND AUDIT BUTTON */}
                        <button
                          onClick={() => handleOpenViewModal(s)}
                          className="ea-btn ea-btn-sm ea-btn-secondary"
                          style={{
                            padding: '6px 12px',
                            fontSize: '0.8rem',
                            fontWeight: '700',
                            background: '#e0e7ff',
                            color: '#4338ca',
                            borderColor: '#c7d2fe'
                          }}
                          title="View Sponsor Spend and Events Breakdown"
                        >
                          <FiEye /> View
                        </button>

                        {/* 2. RECORD INSTALLMENT BUTTON */}
                        {parseFloat(s.pending_amount) > 0 && (
                          <button
                            onClick={() => handleOpenPaymentModal(s)}
                            className="ea-btn ea-btn-sm ea-btn-success"
                            style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                            title="Record Sponsor Payment Installment"
                          >
                            + Pay
                          </button>
                        )}

                        {/* 3. SLEEK DELETE BUTTON */}
                        <button
                          onClick={() => {
                            setSponsorToDelete(s);
                            setShowDeleteConfirmModal(true);
                          }}
                          className="ea-btn-delete-icon"
                          title="Delete Sponsor Record"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: VIEW SPONSOR FINANCIAL & EVENT SPEND AUDIT (Primary Feature) */}
      {showViewModal && selectedSponsor && (
        <div className="ea-modal-backdrop" onClick={() => setShowViewModal(false)}>
          <div
            className="ea-modal"
            style={{ maxWidth: '820px', width: '95%' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ea-modal-header" style={{ borderBottomColor: '#e2e8f0', background: '#f8fafc' }}>
              <div>
                <h4 style={{ margin: 0, fontWeight: '800', color: '#0f172a' }}>
                  {selectedSponsor.sponsor_name} — Sponsorship & Event Spend
                </h4>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '3px' }}>
                  Owner: <strong>{selectedSponsor.contact_person || selectedSponsor.owner_name || 'N/A'}</strong>
                  {selectedSponsor.mobile && ` • Phone: ${selectedSponsor.mobile}`}
                  {selectedSponsor.email && ` • Email: ${selectedSponsor.email}`}
                </div>
              </div>
              <button
                className="ea-modal-close"
                onClick={() => setShowViewModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="ea-modal-body" style={{ maxHeight: '74vh', overflowY: 'auto' }}>
              {/* Highlight Banner: Total Sponsor Paid Amount Across ALL Events */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                  border: '1px solid #a7f3d0',
                  borderRadius: '12px',
                  padding: '18px 20px',
                  marginBottom: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div>
                  <span style={{ fontSize: '0.82rem', fontWeight: '800', color: '#065f46', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    💰 Total Paid Amount Across All Events
                  </span>
                  <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#047857', marginTop: '2px' }}>
                    ₹{parseFloat(selectedSponsor.total_sponsor_paid_all_events || selectedSponsor.amount_received || 0).toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#065f46', marginTop: '3px' }}>
                    Total Pledged: ₹{parseFloat(selectedSponsor.total_sponsor_agreed_all_events || selectedSponsor.agreed_amount || 0).toLocaleString('en-IN')}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span className="ea-badge ea-badge-success" style={{ fontSize: '0.85rem', padding: '6px 12px' }}>
                    <FiCheckCircle /> Verified Sponsor
                  </span>
                  <div style={{ fontSize: '0.8rem', color: '#047857', marginTop: '4px' }}>
                    {selectedSponsor.all_events_breakdown?.length || 1} Event(s) Sponsored
                  </div>
                </div>
              </div>

              {/* SECTION: WHICH EVENTS ARE SPENT & EVENT BUDGET BREAKDOWN */}
              <div style={{ marginBottom: '24px' }}>
                <h5 style={{ margin: '0 0 12px 0', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FiActivity style={{ color: '#6366f1' }} /> Which Events Are Spent & Budget Breakdown
                </h5>

                {selectedSponsor.all_events_breakdown && selectedSponsor.all_events_breakdown.length > 0 ? (
                  selectedSponsor.all_events_breakdown.map((evItem) => {
                    const budgetUtilPercent = evItem.eventBudget > 0
                      ? Math.min(100, Math.round((evItem.eventExpenses / evItem.eventBudget) * 100))
                      : 0;

                    return (
                      <div
                        key={evItem.eventId}
                        style={{
                          border: '1px solid #e2e8f0',
                          borderRadius: '12px',
                          padding: '16px',
                          marginBottom: '14px',
                          background: '#fff'
                        }}
                      >
                        {/* Event Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                          <div>
                            <span style={{ fontSize: '1rem', fontWeight: '800', color: '#0f172a' }}>
                              🎪 {evItem.eventName}
                            </span>
                            <span className="ea-badge ea-badge-slate" style={{ marginLeft: '8px' }}>
                              {evItem.eventCategory}
                            </span>
                          </div>

                          <div style={{ fontSize: '0.82rem', color: '#64748b', display: 'flex', gap: '12px', alignItems: 'center' }}>
                            {evItem.eventDate && (
                              <span><FiCalendar style={{ marginRight: '4px' }} /> {evItem.eventDate}</span>
                            )}
                            {evItem.venue && (
                              <span><FiMapPin style={{ marginRight: '4px' }} /> {evItem.venue}</span>
                            )}
                          </div>
                        </div>

                        {/* Four Key Metrics for this Event */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px', marginBottom: '12px' }}>
                          <div style={{ padding: '10px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                            <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                              Sponsor Contribution
                            </div>
                            <div style={{ fontSize: '1rem', fontWeight: '800', color: '#059669', marginTop: '2px' }}>
                              ₹{parseFloat(evItem.sponsorReceived || 0).toLocaleString('en-IN')}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                              Agreed: ₹{parseFloat(evItem.sponsorAgreed || 0).toLocaleString('en-IN')}
                            </div>
                          </div>

                          <div style={{ padding: '10px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                            <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                              Total Event Budget
                            </div>
                            <div style={{ fontSize: '1rem', fontWeight: '800', color: '#0f172a', marginTop: '2px' }}>
                              ₹{parseFloat(evItem.eventBudget || 0).toLocaleString('en-IN')}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                              Estimated cap
                            </div>
                          </div>

                          <div style={{ padding: '10px', background: '#fff1f2', borderRadius: '8px', border: '1px solid #fecdd3' }}>
                            <div style={{ fontSize: '0.72rem', color: '#9f1239', fontWeight: '700', textTransform: 'uppercase' }}>
                              Actual Expenses Spent
                            </div>
                            <div style={{ fontSize: '1rem', fontWeight: '800', color: '#e11d48', marginTop: '2px' }}>
                              ₹{parseFloat(evItem.eventExpenses || 0).toLocaleString('en-IN')}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#be123c' }}>
                              {budgetUtilPercent}% utilized
                            </div>
                          </div>

                          <div style={{ padding: '10px', background: '#ecfdf5', borderRadius: '8px', border: '1px solid #a7f3d0' }}>
                            <div style={{ fontSize: '0.72rem', color: '#065f46', fontWeight: '700', textTransform: 'uppercase' }}>
                              Remaining Event Budget
                            </div>
                            <div style={{ fontSize: '1rem', fontWeight: '800', color: '#059669', marginTop: '2px' }}>
                              ₹{parseFloat(evItem.eventRemainingBudget || 0).toLocaleString('en-IN')}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#047857' }}>
                              Available balance
                            </div>
                          </div>
                        </div>

                        {/* Budget Utilization Progress Bar */}
                        <div style={{ marginBottom: '10px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: '#64748b', marginBottom: '4px' }}>
                            <span>Budget Utilization: <strong>{budgetUtilPercent}%</strong></span>
                            <span>Remaining: <strong>₹{parseFloat(evItem.eventRemainingBudget || 0).toLocaleString('en-IN')}</strong></span>
                          </div>
                          <div style={{ height: '7px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${budgetUtilPercent}%`,
                                height: '100%',
                                background: budgetUtilPercent > 90 ? '#ef4444' : budgetUtilPercent > 70 ? '#f59e0b' : '#10b981',
                                borderRadius: '4px'
                              }}
                            />
                          </div>
                        </div>

                        {/* Recent Expenses Breakdown for this Event */}
                        {evItem.recentExpenses && evItem.recentExpenses.length > 0 && (
                          <div style={{ marginTop: '10px', borderTop: '1px solid #f1f5f9', paddingTop: '8px' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>
                              Itemized Expenses Incurred for this Event:
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              {evItem.recentExpenses.map(exp => (
                                <div
                                  key={exp.id}
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    fontSize: '0.78rem',
                                    padding: '4px 8px',
                                    background: '#f8fafc',
                                    borderRadius: '6px'
                                  }}
                                >
                                  <span>{exp.expense_title}</span>
                                  <strong style={{ color: '#e11d48' }}>
                                    ₹{parseFloat(exp.amount).toLocaleString('en-IN')}
                                  </strong>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '10px', color: '#64748b', fontSize: '0.85rem' }}>
                    Event spend breakdown is currently being calculated for this sponsor.
                  </div>
                )}
              </div>

              {/* SECTION: INSTALLMENTS PAYMENT HISTORY */}
              <div>
                <h5 style={{ margin: '0 0 10px 0', fontWeight: '800', color: '#0f172a' }}>
                  📜 Sponsorship Payment Installments
                </h5>
                {selectedSponsor.payments && selectedSponsor.payments.length > 0 ? (
                  <div className="ea-table-responsive">
                    <table className="ea-table" style={{ fontSize: '0.82rem' }}>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Payment Date</th>
                          <th>Amount Paid</th>
                          <th>Method</th>
                          <th>Reference #</th>
                          <th>Proof</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedSponsor.payments.map((p, idx) => (
                          <tr key={p.id}>
                            <td>#{idx + 1}</td>
                            <td>{p.payment_date}</td>
                            <td>
                              <strong style={{ color: '#059669' }}>
                                ₹{parseFloat(p.amount).toLocaleString('en-IN')}
                              </strong>
                            </td>
                            <td>
                              <span className="ea-badge ea-badge-info">{p.payment_method}</span>
                            </td>
                            <td>
                              <code style={{ fontSize: '0.75rem' }}>{p.transaction_reference}</code>
                            </td>
                            <td>
                              {p.proof_document_url ? (
                                <a
                                  href={p.proof_document_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="ea-btn ea-btn-sm ea-btn-secondary"
                                  style={{ padding: '3px 8px', fontSize: '0.72rem' }}
                                >
                                  <FiExternalLink /> View
                                </a>
                              ) : (
                                <span style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '0.72rem' }}>Bank Transfer</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>
                    No installment payments recorded yet for this sponsor.
                  </p>
                )}
              </div>
            </div>

            <div className="ea-modal-footer">
              <button
                type="button"
                className="ea-btn ea-btn-secondary"
                onClick={() => setShowViewModal(false)}
              >
                Close Audit View
              </button>
              {parseFloat(selectedSponsor.pending_amount || 0) > 0 && (
                <button
                  type="button"
                  className="ea-btn ea-btn-success"
                  onClick={() => {
                    setShowViewModal(false);
                    handleOpenPaymentModal(selectedSponsor);
                  }}
                >
                  + Record Installment
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD SPONSOR TO EVENT (Brand Name Only) */}
      {showAddModal && (
        <div className="ea-modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="ea-modal" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <div className="ea-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiAward style={{ color: '#6366f1', fontSize: '1.2rem' }} />
                <h4 style={{ margin: 0 }}>Add Brand Sponsor to Event</h4>
              </div>
              <button
                className="ea-modal-close"
                onClick={() => setShowAddModal(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleAddSponsorSubmit}>
              <div className="ea-modal-body">
                {/* BRAND SPONSOR DROPDOWN */}
                <div className="ea-form-group" style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="ea-form-label" style={{ fontWeight: '700', color: '#1e293b', margin: 0 }}>
                      🏢 Select Brand Sponsor *
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowQuickBrandModal(true)}
                      style={{
                        background: '#e0e7ff',
                        color: '#4338ca',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '4px 10px',
                        fontSize: '0.78rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <FiPlus /> + Register New Brand
                    </button>
                  </div>

                  <select
                    className="ea-form-control"
                    style={{ fontSize: '0.92rem', padding: '10px 12px', fontWeight: '600' }}
                    value={newSponsor.brandId}
                    onChange={(e) => selectBrandById(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Brand Sponsor --</option>
                    {availableBrands.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.brand_name} {b.owner_name ? `(${b.owner_name})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Target Event */}
                <div className="ea-form-group">
                  <label className="ea-form-label">🎪 Target Event *</label>
                  <select
                    className="ea-form-control"
                    value={newSponsor.eventId}
                    onChange={(e) => setNewSponsor({ ...newSponsor, eventId: Number(e.target.value) })}
                    required
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.name} ({ev.category}) • Budget: ₹{parseFloat(ev.estimated_budget || 0).toLocaleString('en-IN')}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Brand Name (Only Brand Name, not duplicate Company Name) */}
                <div className="ea-form-group">
                  <label className="ea-form-label">Sponsor Brand Name *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. SVS Foods, Chennai Silks"
                    value={newSponsor.sponsorName}
                    onChange={(e) => setNewSponsor({ ...newSponsor, sponsorName: e.target.value })}
                    required
                  />
                </div>

                {/* Package & Agreed Amount */}
                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label className="ea-form-label">Sponsorship Package *</label>
                    <select
                      className="ea-form-control"
                      value={newSponsor.sponsorshipPackage}
                      onChange={(e) => setNewSponsor({ ...newSponsor, sponsorshipPackage: e.target.value })}
                    >
                      <option value="Title Sponsor">👑 Title Sponsor</option>
                      <option value="Powered By Sponsor">⚡ Powered By Sponsor</option>
                      <option value="Associate Sponsor">🤝 Associate Sponsor</option>
                      <option value="Co-Sponsor">🌟 Co-Sponsor</option>
                      <option value="Stall & Food Partner">🍽️ Stall & Food Partner</option>
                      <option value="Beverage Partner">🥤 Beverage Partner</option>
                    </select>
                  </div>

                  <div className="ea-form-group">
                    <label className="ea-form-label">Agreed Amount (₹) *</label>
                    <input
                      type="number"
                      className="ea-form-control"
                      placeholder="e.g. 300000"
                      value={newSponsor.agreedAmount}
                      onChange={(e) => setNewSponsor({ ...newSponsor, agreedAmount: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Contact Person & Phone */}
                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label className="ea-form-label">Contact / Owner Name</label>
                    <input
                      type="text"
                      className="ea-form-control"
                      placeholder="e.g. Mr. Rajesh Kumar"
                      value={newSponsor.contactPerson}
                      onChange={(e) => setNewSponsor({ ...newSponsor, contactPerson: e.target.value })}
                    />
                  </div>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Phone Number</label>
                    <input
                      type="tel"
                      className="ea-form-control"
                      placeholder="+91 98401 XXXXX"
                      value={newSponsor.mobile}
                      onChange={(e) => setNewSponsor({ ...newSponsor, mobile: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Adding Sponsor...' : 'Confirm Sponsor Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: QUICK REGISTER BRAND SPONSOR (Brand Name Only) */}
      {showQuickBrandModal && (
        <div className="ea-modal-backdrop" onClick={() => setShowQuickBrandModal(false)}>
          <div className="ea-modal" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <div className="ea-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiBriefcase style={{ color: '#6366f1', fontSize: '1.2rem' }} />
                <h4 style={{ margin: 0 }}>Register Brand Sponsor</h4>
              </div>
              <button
                className="ea-modal-close"
                onClick={() => setShowQuickBrandModal(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleQuickBrandSubmit}>
              <div className="ea-modal-body">
                {/* Brand Name Only (As user specified) */}
                <div className="ea-form-group">
                  <label className="ea-form-label">Sponsor Brand Name *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. SVS Foods, Royal Sweets"
                    value={quickBrandForm.brandName}
                    onChange={(e) => setQuickBrandForm({ ...quickBrandForm, brandName: e.target.value })}
                    required
                  />
                </div>

                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label className="ea-form-label">Owner Name *</label>
                    <input
                      type="text"
                      className="ea-form-control"
                      placeholder="e.g. Sundar Rajan"
                      value={quickBrandForm.ownerName}
                      onChange={(e) => setQuickBrandForm({ ...quickBrandForm, ownerName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Phone Number *</label>
                    <input
                      type="tel"
                      className="ea-form-control"
                      placeholder="+91 98401 23456"
                      value={quickBrandForm.phone}
                      onChange={(e) => setQuickBrandForm({ ...quickBrandForm, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="ea-form-group">
                  <label className="ea-form-label">Email Address (Optional)</label>
                  <input
                    type="email"
                    className="ea-form-control"
                    placeholder="contact@brand.com"
                    value={quickBrandForm.email}
                    onChange={(e) => setQuickBrandForm({ ...quickBrandForm, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowQuickBrandModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Registering...' : 'Save Brand to Directory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: RECORD SPONSOR INSTALLMENT PAYMENT */}
      {showPaymentModal && selectedSponsor && (
        <div className="ea-modal-backdrop" onClick={() => setShowPaymentModal(false)}>
          <div className="ea-modal" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <div className="ea-modal-header">
              <h4 style={{ margin: 0 }}>Record Sponsor Installment</h4>
              <button
                className="ea-modal-close"
                onClick={() => setShowPaymentModal(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handlePaymentSubmit}>
              <div className="ea-modal-body">
                <div style={{ padding: '12px 14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                  <div style={{ fontWeight: '800', color: '#0f172a' }}>{selectedSponsor.sponsor_name}</div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                    Agreed: ₹{parseFloat(selectedSponsor.agreed_amount).toLocaleString('en-IN')} •
                    Already Paid: ₹{parseFloat(selectedSponsor.amount_received || 0).toLocaleString('en-IN')} •
                    Pending: <strong style={{ color: '#ef4444' }}>₹{parseFloat(selectedSponsor.pending_amount || 0).toLocaleString('en-IN')}</strong>
                  </div>
                </div>

                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label className="ea-form-label">Installment Amount (₹) *</label>
                    <input
                      type="number"
                      className="ea-form-control"
                      value={paymentForm.amount}
                      onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                      required
                    />
                  </div>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Payment Date *</label>
                    <input
                      type="date"
                      className="ea-form-control"
                      value={paymentForm.paymentDate}
                      onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label className="ea-form-label">Payment Method *</label>
                    <select
                      className="ea-form-control"
                      value={paymentForm.paymentMethod}
                      onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                    >
                      <option value="Bank Transfer (NEFT/RTGS)">Bank Transfer (NEFT/RTGS)</option>
                      <option value="UPI">UPI / GPay / PhonePe</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Cash">Cash</option>
                    </select>
                  </div>
                  <div className="ea-form-group">
                    <label className="ea-form-label">Transaction Reference #</label>
                    <input
                      type="text"
                      className="ea-form-control"
                      placeholder="e.g. UTR / Ref No"
                      value={paymentForm.transactionReference}
                      onChange={(e) => setPaymentForm({ ...paymentForm, transactionReference: e.target.value })}
                    />
                  </div>
                </div>

                <div className="ea-form-group">
                  <label className="ea-form-label">Proof Document (Image / PDF URL)</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="https://... or uploaded proof URL"
                    value={paymentForm.proofDocumentUrl}
                    onChange={(e) => setPaymentForm({ ...paymentForm, proofDocumentUrl: e.target.value })}
                  />
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowPaymentModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-success"
                  disabled={saving}
                >
                  {saving ? 'Recording...' : 'Record Payment to Ledger'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: SLEEK DELETE CONFIRMATION */}
      {showDeleteConfirmModal && sponsorToDelete && (
        <div className="ea-modal-backdrop" onClick={() => setShowDeleteConfirmModal(false)}>
          <div className="ea-modal" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div className="ea-modal-header" style={{ borderBottomColor: '#fee2e2' }}>
              <h4 style={{ color: '#b91c1c', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiTrash2 /> Remove Sponsor Assignment
              </h4>
              <button
                className="ea-modal-close"
                onClick={() => setShowDeleteConfirmModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="ea-modal-body">
              <p style={{ margin: '0 0 10px 0', fontSize: '0.92rem', color: '#1e293b' }}>
                Are you sure you want to remove <strong>{sponsorToDelete.sponsor_name}</strong> from <strong>{sponsorToDelete.event_name}</strong>?
              </p>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', lineHeight: 1.5 }}>
                This will delete the sponsorship agreement (₹{parseFloat(sponsorToDelete.agreed_amount || 0).toLocaleString('en-IN')}) and any associated payment records.
              </p>
            </div>
            <div className="ea-modal-footer">
              <button
                type="button"
                className="ea-btn ea-btn-secondary"
                onClick={() => setShowDeleteConfirmModal(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ea-btn-delete-sleek"
                onClick={handleConfirmDeleteSponsor}
                disabled={saving}
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                {saving ? 'Removing...' : 'Yes, Delete Sponsor'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
