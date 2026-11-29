import React, { useState, useEffect } from 'react';
import {
  FiAlertCircle, FiDollarSign, FiCheckCircle, FiClock,
  FiXCircle, FiRefreshCw, FiPlus, FiSend, FiUser,
  FiFileText, FiShield, FiBriefcase, FiTrendingDown, FiCheck
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminEmergencyFunds() {
  const [requests, setRequests] = useState([]);
  const [partners, setPartners] = useState([]);
  const [events, setEvents] = useState([]);
  const [accountBalance, setAccountBalance] = useState(0);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [actionLoading, setActionLoading] = useState(false);

  // Modals state
  const [showDisburseModal, setShowDisburseModal] = useState(false);
  const [showDirectIssueModal, setShowDirectIssueModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showSettleModal, setShowSettleModal] = useState(false);

  const [selectedRequest, setSelectedRequest] = useState(null);

  // Disburse Form
  const [disburseForm, setDisburseForm] = useState({
    amountDisbursed: '',
    paymentMethod: 'Bank Transfer',
    transactionRef: '',
    disbursedByRole: 'Account Manager',
    disbursedByName: 'Account Manager',
    notes: 'Emergency fund approved and transferred'
  });

  // Direct Issue Form
  const [directForm, setDirectForm] = useState({
    partnerId: '',
    eventId: '',
    amount: '',
    purpose: '',
    urgencyReason: 'Urgent operational cash advance',
    disbursedByRole: 'Account Manager',
    disbursedByName: 'Account Manager',
    paymentMethod: 'Bank Transfer',
    transactionRef: '',
    notes: ''
  });

  // Reject Form
  const [rejectReason, setRejectReason] = useState('');

  // Settle Form
  const [settleNotes, setSettleNotes] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [emgRes, partnersRes, eventsRes] = await Promise.all([
        eventService.getAllEmergencyFunds({ status: filterStatus }),
        eventService.getAllPartners(),
        eventService.getAllEvents()
      ]);

      if (emgRes.data?.success) {
        setRequests(emgRes.data.requests);
        setAccountBalance(emgRes.data.accountBalance || 0);
        setSummary(emgRes.data.summary || {});
      }

      if (partnersRes.data?.success) {
        setPartners(partnersRes.data.partners);
        if (partnersRes.data.partners.length > 0 && !directForm.partnerId) {
          setDirectForm(prev => ({ ...prev, partnerId: partnersRes.data.partners[0].id }));
        }
      }

      if (eventsRes.data?.success) {
        setEvents(eventsRes.data.events);
        if (eventsRes.data.events.length > 0 && !directForm.eventId) {
          setDirectForm(prev => ({ ...prev, eventId: eventsRes.data.events[0].id }));
        }
      }
    } catch (err) {
      toast.error('Failed to load emergency funds data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterStatus]);

  // Open Disburse Modal
  const handleOpenDisburse = (req) => {
    setSelectedRequest(req);
    setDisburseForm({
      amountDisbursed: req.amount_requested,
      paymentMethod: 'Bank Transfer',
      transactionRef: `TXN-EMG-${Date.now().toString(36).toUpperCase()}`,
      disbursedByRole: 'Account Manager',
      disbursedByName: 'Account Manager',
      notes: `Approved emergency funds for ${req.purpose}`
    });
    setShowDisburseModal(true);
  };

  // Submit Disbursement
  const handleDisburseSubmit = async (e) => {
    e.preventDefault();
    const disburseAmt = parseFloat(disburseForm.amountDisbursed);
    if (!disburseAmt || disburseAmt <= 0) {
      return toast.error('Please enter a valid disbursement amount');
    }

    if (disburseAmt > accountBalance) {
      return toast.error(`Insufficient account balance! Available: ₹${accountBalance.toLocaleString('en-IN')}`);
    }

    try {
      setActionLoading(true);
      const res = await eventService.disburseEmergencyFund({
        requestId: selectedRequest.id,
        ...disburseForm,
        amountDisbursed: disburseAmt
      });
      if (res.data?.success) {
        toast.success(res.data.message || 'Emergency fund disbursed successfully!');
        setShowDisburseModal(false);
        setSelectedRequest(null);
        loadData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to disburse emergency fund');
    } finally {
      setActionLoading(false);
    }
  };

  // Submit Direct Issue
  const handleDirectIssueSubmit = async (e) => {
    e.preventDefault();
    const amt = parseFloat(directForm.amount);
    if (!amt || amt <= 0 || !directForm.purpose) {
      return toast.error('Partner, valid amount, and purpose are required');
    }

    if (amt > accountBalance) {
      return toast.error(`Insufficient account balance! Available: ₹${accountBalance.toLocaleString('en-IN')}`);
    }

    try {
      setActionLoading(true);
      const res = await eventService.directIssueEmergencyFund({
        ...directForm,
        amount: amt,
        transactionRef: directForm.transactionRef || `TXN-EMG-${Date.now().toString(36).toUpperCase()}`
      });
      if (res.data?.success) {
        toast.success(res.data.message || 'Emergency advance directly issued to partner!');
        setShowDirectIssueModal(false);
        setDirectForm(prev => ({
          ...prev,
          amount: '',
          purpose: '',
          notes: ''
        }));
        loadData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to issue emergency fund');
    } finally {
      setActionLoading(false);
    }
  };

  // Submit Rejection
  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      const res = await eventService.rejectEmergencyFund({
        requestId: selectedRequest.id,
        reason: rejectReason
      });
      if (res.data?.success) {
        toast.success('Emergency fund request rejected');
        setShowRejectModal(false);
        setSelectedRequest(null);
        setRejectReason('');
        loadData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject request');
    } finally {
      setActionLoading(false);
    }
  };

  // Submit Settlement
  const handleSettleSubmit = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      const res = await eventService.settleEmergencyFund({
        requestId: selectedRequest.id,
        notes: settleNotes
      });
      if (res.data?.success) {
        toast.success('Emergency fund advance marked as settled');
        setShowSettleModal(false);
        setSelectedRequest(null);
        setSettleNotes('');
        loadData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to settle emergency fund');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="ea-badge ea-badge-warning"><FiClock /> Pending Approval</span>;
      case 'DISBURSED':
        return <span className="ea-badge ea-badge-success"><FiCheckCircle /> Money Disbursed</span>;
      case 'SETTLED':
        return <span className="ea-badge ea-badge-indigo"><FiCheck /> Fully Settled</span>;
      case 'REJECTED':
        return <span className="ea-badge ea-badge-danger"><FiXCircle /> Declined</span>;
      default:
        return <span className="ea-badge ea-badge-slate">{status}</span>;
    }
  };

  const projectedRemainingBalance = disburseForm.amountDisbursed
    ? Math.max(0, accountBalance - parseFloat(disburseForm.amountDisbursed || 0))
    : accountBalance;

  const isDisburseExceedingBalance = parseFloat(disburseForm.amountDisbursed || 0) > accountBalance;
  const isDirectExceedingBalance = parseFloat(directForm.amount || 0) > accountBalance;

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🚨 Emergency Funds Management
          </h4>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Account Manager & Overall Manager cash advances, partner emergency requests, and fund disbursements.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button onClick={loadData} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw className={loading ? 'ea-spin' : ''} /> Refresh
          </button>
          <button
            onClick={() => setShowDirectIssueModal(true)}
            className="ea-btn ea-btn-primary"
          >
            <FiPlus /> Issue Emergency Advance
          </button>
        </div>
      </div>

      {/* Account Balance & Liquidity Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)',
          borderRadius: '14px',
          padding: '20px 24px',
          color: '#ffffff',
          marginBottom: '22px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          boxShadow: '0 4px 14px rgba(4, 120, 87, 0.25)'
        }}
      >
        <div>
          <span style={{ fontSize: '0.82rem', fontWeight: '800', letterSpacing: '0.05em', textTransform: 'uppercase', color: '#a7f3d0' }}>
            🏦 Live Company Account Balance (Available Funds)
          </span>
          <div style={{ fontSize: '2.2rem', fontWeight: '900', letterSpacing: '-0.03em', marginTop: '4px' }}>
            ₹{accountBalance.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.82rem', color: '#d1fae5', marginTop: '4px' }}>
            If a partner needs emergency cash (e.g. ₹50,000), the <strong>Account Manager</strong> provides the money directly from this balance.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ background: 'rgba(255,255,255,0.15)', padding: '10px 16px', borderRadius: '10px', backdropFilter: 'blur(6px)' }}>
            <div style={{ fontSize: '0.72rem', color: '#a7f3d0', textTransform: 'uppercase', fontWeight: '700' }}>
              Total Disbursed Advances
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: '800', marginTop: '2px' }}>
              ₹{(summary.totalDisbursed || 0).toLocaleString('en-IN')}
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.15)', padding: '10px 16px', borderRadius: '10px', backdropFilter: 'blur(6px)' }}>
            <div style={{ fontSize: '0.72rem', color: '#fef08a', textTransform: 'uppercase', fontWeight: '700' }}>
              Pending Partner Requests
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: '800', marginTop: '2px', color: '#fef08a' }}>
              ₹{(summary.totalPendingAmount || 0).toLocaleString('en-IN')} ({summary.pendingCount || 0})
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="ea-kpi-grid" style={{ marginBottom: '22px' }}>
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon icon-emerald"><FiDollarSign /></div>
          <div>
            <div className="ea-kpi-title">AVAILABLE ACCOUNT BALANCE</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{accountBalance.toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-subtext">Liquid company cash pool</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon icon-indigo"><FiSend /></div>
          <div>
            <div className="ea-kpi-title">TOTAL DISBURSED FUNDS</div>
            <div className="ea-kpi-value">
              ₹{(summary.totalDisbursed || 0).toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-subtext">Provided by Account Manager</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon icon-amber"><FiClock /></div>
          <div>
            <div className="ea-kpi-title">PENDING APPROVALS</div>
            <div className="ea-kpi-value" style={{ color: summary.pendingCount > 0 ? '#d97706' : '#64748b' }}>
              {summary.pendingCount || 0} Request(s)
            </div>
            <div className="ea-kpi-subtext">
              ₹{(summary.totalPendingAmount || 0).toLocaleString('en-IN')} awaiting review
            </div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon" style={{ background: '#f1f5f9', color: '#475569' }}>
            <FiShield />
          </div>
          <div>
            <div className="ea-kpi-title">AUTHORITY ROLES</div>
            <div className="ea-kpi-value" style={{ fontSize: '1.15rem' }}>
              Account & Overall Mgr
            </div>
            <div className="ea-kpi-subtext">Dual-role governance</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #e2e8f0', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['ALL', 'PENDING', 'DISBURSED', 'SETTLED', 'REJECTED'].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            style={{
              padding: '8px 16px',
              border: 'none',
              background: 'none',
              fontSize: '0.88rem',
              fontWeight: filterStatus === st ? '800' : '600',
              color: filterStatus === st ? '#059669' : '#64748b',
              borderBottom: filterStatus === st ? '3px solid #059669' : '3px solid transparent',
              marginBottom: '-2px',
              cursor: 'pointer'
            }}
          >
            {st === 'ALL' ? 'All Requests' : st}
          </button>
        ))}
      </div>

      {/* Requests Table */}
      <div className="ea-card">
        <div className="ea-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h5 style={{ margin: 0, fontWeight: '700' }}>
            🚨 Partner Emergency Fund Requests ({requests.length})
          </h5>
          <span className="ea-badge ea-badge-slate">
            Governed by Account Manager
          </span>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>REQUEST CODE</th>
                <th>PARTNER & ROLE</th>
                <th>PURPOSE & URGENCY</th>
                <th>EVENT</th>
                <th>REQUESTED (₹)</th>
                <th>DISBURSED (₹)</th>
                <th>STATUS</th>
                <th>MANAGED BY</th>
                <th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '40px' }}>
                    <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#059669' }} />
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    No emergency fund requests found matching your filter.
                  </td>
                </tr>
              ) : (
                requests.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong style={{ fontFamily: 'monospace', fontSize: '0.88rem', color: '#0f172a' }}>
                        {r.request_code}
                      </strong>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.92rem', color: '#0f172a', display: 'block' }}>
                        {r.partner_name}
                      </strong>
                      <span className="ea-badge ea-badge-slate" style={{ marginTop: '2px' }}>
                        {r.partner_designation} ({r.partner_code})
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.86rem', color: '#0f172a', fontWeight: '600' }}>
                        {r.purpose}
                      </div>
                      {r.urgency_reason && (
                        <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '2px' }}>
                          Urgency: {r.urgency_reason}
                        </div>
                      )}
                      {r.required_by_date && (
                        <div style={{ fontSize: '0.72rem', color: '#e11d48', fontWeight: '700', marginTop: '2px' }}>
                          Needed by: {r.required_by_date}
                        </div>
                      )}
                    </td>
                    <td>
                      <span style={{ fontSize: '0.84rem', fontWeight: '600', color: '#1e293b' }}>
                        {r.event_name ? `🎪 ${r.event_name}` : '🌐 General Festival Operations'}
                      </span>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>
                        ₹{parseFloat(r.amount_requested).toLocaleString('en-IN')}
                      </strong>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.96rem', color: r.amount_disbursed > 0 ? '#059669' : '#64748b' }}>
                        ₹{parseFloat(r.amount_disbursed || 0).toLocaleString('en-IN')}
                      </strong>
                    </td>
                    <td>{getStatusBadge(r.status)}</td>
                    <td>
                      {r.disbursed_by_name ? (
                        <div>
                          <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#047857', display: 'block' }}>
                            {r.disbursed_by_role}
                          </span>
                          <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                            {r.disbursed_by_name} • {r.payment_method}
                          </span>
                          {r.transaction_ref && (
                            <div style={{ fontSize: '0.7rem', color: '#475569', fontFamily: 'monospace' }}>
                              Ref: {r.transaction_ref}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.76rem', color: '#94a3b8', fontStyle: 'italic' }}>
                          Awaiting Account Manager
                        </span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center', justifyContent: 'flex-end' }}>
                        {/* DISBURSE BUTTON */}
                        {r.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleOpenDisburse(r)}
                              className="ea-btn ea-btn-sm ea-btn-success"
                              style={{ padding: '6px 12px', fontSize: '0.8rem', fontWeight: '700' }}
                              title="Account Manager Provides Money"
                            >
                              💸 Disburse Money
                            </button>
                            <button
                              onClick={() => {
                                setSelectedRequest(r);
                                setShowRejectModal(true);
                              }}
                              className="ea-btn ea-btn-sm ea-btn-secondary"
                              style={{ padding: '6px 10px', fontSize: '0.78rem', color: '#e11d48' }}
                              title="Decline Request"
                            >
                              ✕ Decline
                            </button>
                          </>
                        )}

                        {/* SETTLE ADVANCE BUTTON */}
                        {r.status === 'DISBURSED' && (
                          <button
                            onClick={() => {
                              setSelectedRequest(r);
                              setShowSettleModal(true);
                            }}
                            className="ea-btn ea-btn-sm ea-btn-secondary"
                            style={{ padding: '6px 10px', fontSize: '0.78rem', color: '#047857' }}
                            title="Mark Advance as Settled"
                          >
                            <FiCheck /> Settle
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: DISBURSE EMERGENCY FUND (ACCOUNT MANAGER PROVIDES MONEY) */}
      {showDisburseModal && selectedRequest && (
        <div className="ea-modal-backdrop" onClick={() => !actionLoading && setShowDisburseModal(false)}>
          <div className="ea-modal" style={{ maxWidth: '580px' }} onClick={e => e.stopPropagation()}>
            <div className="ea-modal-header" style={{ background: '#ecfdf5', borderBottomColor: '#a7f3d0' }}>
              <h4 style={{ margin: 0, color: '#065f46', display: 'flex', alignItems: 'center', gap: '8px' }}>
                💸 Disburse Emergency Fund to Partner
              </h4>
              <button
                className="ea-modal-close"
                onClick={() => !actionLoading && setShowDisburseModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleDisburseSubmit}>
              <div className="ea-modal-body">
                {/* Account Balance vs Request Calculation */}
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '14px', marginBottom: '16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', textAlign: 'center' }}>
                    <div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>
                        Account Balance
                      </div>
                      <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#059669', marginTop: '2px' }}>
                        ₹{accountBalance.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>
                        Disbursement Amount
                      </div>
                      <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#e11d48', marginTop: '2px' }}>
                        - ₹{parseFloat(disburseForm.amountDisbursed || 0).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>
                        Remaining Balance
                      </div>
                      <div style={{ fontSize: '1.1rem', fontWeight: '800', color: projectedRemainingBalance >= 0 ? '#0f172a' : '#e11d48', marginTop: '2px' }}>
                        ₹{projectedRemainingBalance.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>

                {isDisburseExceedingBalance && (
                  <div style={{ background: '#fee2e2', border: '1px solid #fecdd3', borderRadius: '8px', padding: '10px 14px', marginBottom: '14px', color: '#991b1b', fontSize: '0.84rem', fontWeight: '700' }}>
                    ⚠️ Warning: Disbursement amount exceeds available company account balance (₹{accountBalance.toLocaleString('en-IN')})!
                  </div>
                )}

                {/* Partner Details */}
                <div style={{ padding: '10px 14px', background: '#f1f5f9', borderRadius: '8px', marginBottom: '16px', fontSize: '0.82rem', color: '#334155' }}>
                  Partner: <strong>{selectedRequest.partner_name}</strong> ({selectedRequest.partner_code} - {selectedRequest.partner_designation})<br />
                  Purpose: <em>{selectedRequest.purpose}</em><br />
                  {selectedRequest.bank_details && <span>Receiving Account / UPI: <strong>{selectedRequest.bank_details}</strong></span>}
                </div>

                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label>Amount to Disburse (₹) *</label>
                    <input
                      type="number"
                      className="ea-form-control"
                      value={disburseForm.amountDisbursed}
                      onChange={e => setDisburseForm({ ...disburseForm, amountDisbursed: e.target.value })}
                      required
                    />
                  </div>
                  <div className="ea-form-group">
                    <label>Disbursed By Authority *</label>
                    <select
                      className="ea-form-control"
                      value={disburseForm.disbursedByRole}
                      onChange={e => setDisburseForm({ ...disburseForm, disbursedByRole: e.target.value })}
                      required
                    >
                      <option value="Account Manager">Account Manager (Finance & Accounts)</option>
                      <option value="Overall Manager">Overall Manager (Operations / Admin)</option>
                    </select>
                  </div>
                </div>

                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label>Payment Method *</label>
                    <select
                      className="ea-form-control"
                      value={disburseForm.paymentMethod}
                      onChange={e => setDisburseForm({ ...disburseForm, paymentMethod: e.target.value })}
                    >
                      <option value="Bank Transfer">Bank Transfer (NEFT/RTGS/IMPS)</option>
                      <option value="UPI">UPI / GPay / PhonePe</option>
                      <option value="Cash">Cash Handover</option>
                      <option value="Cheque">Company Cheque</option>
                    </select>
                  </div>
                  <div className="ea-form-group">
                    <label>Transaction / UTR Reference #</label>
                    <input
                      type="text"
                      className="ea-form-control"
                      placeholder="e.g. UTR-129384729"
                      value={disburseForm.transactionRef}
                      onChange={e => setDisburseForm({ ...disburseForm, transactionRef: e.target.value })}
                    />
                  </div>
                </div>

                <div className="ea-form-group">
                  <label>Disbursement Notes / Instructions</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. Emergency advance provided for sound setup. Submit bills within 3 days."
                    value={disburseForm.notes}
                    onChange={e => setDisburseForm({ ...disburseForm, notes: e.target.value })}
                  />
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowDisburseModal(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-success"
                  disabled={actionLoading || isDisburseExceedingBalance}
                >
                  {actionLoading ? 'Disbursing...' : 'Confirm & Disburse Funds'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: DIRECT ISSUE EMERGENCY ADVANCE */}
      {showDirectIssueModal && (
        <div className="ea-modal-backdrop" onClick={() => !actionLoading && setShowDirectIssueModal(false)}>
          <div className="ea-modal" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
            <div className="ea-modal-header">
              <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiPlus /> Issue Emergency Cash Advance to Partner
              </h4>
              <button
                className="ea-modal-close"
                onClick={() => !actionLoading && setShowDirectIssueModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleDirectIssueSubmit}>
              <div className="ea-modal-body">
                {isDirectExceedingBalance && (
                  <div style={{ background: '#fee2e2', border: '1px solid #fecdd3', borderRadius: '8px', padding: '10px 14px', marginBottom: '14px', color: '#991b1b', fontSize: '0.84rem', fontWeight: '700' }}>
                    ⚠️ Warning: Advance amount exceeds current company account balance (₹{accountBalance.toLocaleString('en-IN')})!
                  </div>
                )}

                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label>Select Partner *</label>
                    <select
                      className="ea-form-control"
                      value={directForm.partnerId}
                      onChange={e => setDirectForm({ ...directForm, partnerId: e.target.value })}
                      required
                    >
                      {partners.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.partner_code} - {p.designation})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="ea-form-group">
                    <label>Associated Event</label>
                    <select
                      className="ea-form-control"
                      value={directForm.eventId}
                      onChange={e => setDirectForm({ ...directForm, eventId: e.target.value })}
                    >
                      <option value="">🌐 General Festival Operations</option>
                      {events.map(ev => (
                        <option key={ev.id} value={ev.id}>
                          🎪 {ev.name} ({ev.category})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label>Emergency Advance Amount (₹) *</label>
                    <input
                      type="number"
                      className="ea-form-control"
                      placeholder="e.g. 50000"
                      value={directForm.amount}
                      onChange={e => setDirectForm({ ...directForm, amount: e.target.value })}
                      required
                    />
                  </div>
                  <div className="ea-form-group">
                    <label>Disbursed By Authority *</label>
                    <select
                      className="ea-form-control"
                      value={directForm.disbursedByRole}
                      onChange={e => setDirectForm({ ...directForm, disbursedByRole: e.target.value })}
                    >
                      <option value="Account Manager">Account Manager (Finance & Accounts)</option>
                      <option value="Overall Manager">Overall Manager (Operations / Admin)</option>
                    </select>
                  </div>
                </div>

                <div className="ea-form-group">
                  <label>Purpose of Emergency Advance *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. Urgent vendor cash advance for sound & lights setup"
                    value={directForm.purpose}
                    onChange={e => setDirectForm({ ...directForm, purpose: e.target.value })}
                    required
                  />
                </div>

                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label>Payment Method *</label>
                    <select
                      className="ea-form-control"
                      value={directForm.paymentMethod}
                      onChange={e => setDirectForm({ ...directForm, paymentMethod: e.target.value })}
                    >
                      <option value="Bank Transfer">Bank Transfer (NEFT/RTGS/IMPS)</option>
                      <option value="UPI">UPI / GPay / PhonePe</option>
                      <option value="Cash">Cash Handover</option>
                      <option value="Cheque">Company Cheque</option>
                    </select>
                  </div>
                  <div className="ea-form-group">
                    <label>Transaction / UTR Reference #</label>
                    <input
                      type="text"
                      className="ea-form-control"
                      placeholder="e.g. TXN-EMG-10293"
                      value={directForm.transactionRef}
                      onChange={e => setDirectForm({ ...directForm, transactionRef: e.target.value })}
                    />
                  </div>
                </div>

                <div className="ea-form-group">
                  <label>Notes / Settlement Terms</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. Partner will submit official vendor invoices to settle"
                    value={directForm.notes}
                    onChange={e => setDirectForm({ ...directForm, notes: e.target.value })}
                  />
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowDirectIssueModal(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-primary"
                  disabled={actionLoading || isDirectExceedingBalance}
                >
                  {actionLoading ? 'Issuing...' : 'Issue Advance & Disburse'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: REJECT REQUEST */}
      {showRejectModal && selectedRequest && (
        <div className="ea-modal-backdrop" onClick={() => !actionLoading && setShowRejectModal(false)}>
          <div className="ea-modal" style={{ maxWidth: '440px' }} onClick={e => e.stopPropagation()}>
            <div className="ea-modal-header" style={{ borderBottomColor: '#fee2e2' }}>
              <h4 style={{ color: '#b91c1c' }}>Decline Emergency Fund Request</h4>
              <button
                className="ea-modal-close"
                onClick={() => !actionLoading && setShowRejectModal(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleRejectSubmit}>
              <div className="ea-modal-body">
                <p style={{ margin: '0 0 12px 0', fontSize: '0.88rem', color: '#1e293b' }}>
                  Decline emergency request <strong>{selectedRequest.request_code}</strong> (₹{parseFloat(selectedRequest.amount_requested).toLocaleString('en-IN')}) for {selectedRequest.partner_name}?
                </p>
                <div className="ea-form-group">
                  <label>Reason for Declining *</label>
                  <textarea
                    className="ea-form-control"
                    rows="3"
                    placeholder="e.g. Insufficient available account balance or expense should be submitted through regular expense claims."
                    value={rejectReason}
                    onChange={e => setRejectReason(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowRejectModal(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn-delete-sleek"
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Declining...' : 'Decline Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: SETTLE ADVANCE */}
      {showSettleModal && selectedRequest && (
        <div className="ea-modal-backdrop" onClick={() => !actionLoading && setShowSettleModal(false)}>
          <div className="ea-modal" style={{ maxWidth: '460px' }} onClick={e => e.stopPropagation()}>
            <div className="ea-modal-header">
              <h4 style={{ margin: 0 }}>Mark Advance as Settled</h4>
              <button
                className="ea-modal-close"
                onClick={() => !actionLoading && setShowSettleModal(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSettleSubmit}>
              <div className="ea-modal-body">
                <p style={{ margin: '0 0 12px 0', fontSize: '0.88rem', color: '#1e293b' }}>
                  Confirm that the ₹{parseFloat(selectedRequest.amount_disbursed).toLocaleString('en-IN')} emergency advance for <strong>{selectedRequest.partner_name}</strong> has been fully accounted for or returned?
                </p>
                <div className="ea-form-group">
                  <label>Settlement Notes</label>
                  <textarea
                    className="ea-form-control"
                    rows="3"
                    placeholder="e.g. Partner submitted verified vendor bills matching the ₹50,000 cash advance."
                    value={settleNotes}
                    onChange={e => setSettleNotes(e.target.value)}
                  />
                </div>
              </div>
              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowSettleModal(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-success"
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Settling...' : 'Mark Fully Settled'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
