import React, { useState, useEffect } from 'react';
import {
  FiUsers, FiCheckCircle, FiXCircle, FiLock, FiPhone,
  FiMail, FiRefreshCw, FiDollarSign, FiPlus, FiTrash2,
  FiKey, FiShield, FiBriefcase, FiLayers, FiEye, FiEyeOff
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminPartners() {
  const [activeTab, setActiveTab] = useState('partners'); // 'partners' | 'roles'
  const [partners, setPartners] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Modals state
  const [showAddPartnerModal, setShowAddPartnerModal] = useState(false);
  const [showAddRoleModal, setShowAddRoleModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);

  const [selectedPartner, setSelectedPartner] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null); // { type: 'partner'|'role', id, name }

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);

  // Forms
  const [partnerForm, setPartnerForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    roleId: '',
    roleName: '',
    department: '',
    partnerCode: '',
    sharePercentage: '10'
  });

  const [roleForm, setRoleForm] = useState({
    roleName: '',
    department: '',
    description: ''
  });

  const [resetPasswordForm, setResetPasswordForm] = useState({
    newPassword: ''
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [partnersRes, rolesRes] = await Promise.all([
        eventService.getAllPartners(),
        eventService.getAllRoles()
      ]);
      if (partnersRes.data?.success) {
        setPartners(partnersRes.data.partners);
      }
      if (rolesRes.data?.success) {
        setRoles(rolesRes.data.roles);
      }
    } catch (err) {
      toast.error('Failed to load partners and dynamic roles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // When role changes in Add Partner modal, auto-populate department
  const handleRoleSelectChange = (e) => {
    const roleId = e.target.value;
    const selected = roles.find(r => String(r.id) === String(roleId));
    if (selected) {
      setPartnerForm(prev => ({
        ...prev,
        roleId: selected.id,
        roleName: selected.role_name,
        department: selected.department
      }));
    } else {
      setPartnerForm(prev => ({
        ...prev,
        roleId: '',
        roleName: '',
        department: ''
      }));
    }
  };

  // Create Dynamic Role
  const handleCreateRole = async (e) => {
    e.preventDefault();
    if (!roleForm.roleName.trim() || !roleForm.department.trim()) {
      return toast.error('Role name and department are required');
    }
    try {
      setActionLoading(true);
      const res = await eventService.createRole(roleForm);
      if (res.data?.success) {
        toast.success(res.data.message || 'Dynamic role created successfully!');
        setShowAddRoleModal(false);
        setRoleForm({ roleName: '', department: '', description: '' });
        loadData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create role');
    } finally {
      setActionLoading(false);
    }
  };

  // Create Partner with Separate Login
  const handleCreatePartner = async (e) => {
    e.preventDefault();
    if (!partnerForm.name.trim() || !partnerForm.email.trim() || !partnerForm.password.trim() || !partnerForm.phone.trim()) {
      return toast.error('Name, email, password and phone are required');
    }
    try {
      setActionLoading(true);
      const res = await eventService.createPartner(partnerForm);
      if (res.data?.success) {
        toast.success(res.data.message || 'Partner created with login credentials!');
        setShowAddPartnerModal(false);
        setPartnerForm({
          name: '',
          email: '',
          password: '',
          phone: '',
          roleId: '',
          roleName: '',
          department: '',
          partnerCode: '',
          sharePercentage: '10'
        });
        loadData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create partner');
    } finally {
      setActionLoading(false);
    }
  };

  // Reset Partner Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetPasswordForm.newPassword.trim() || resetPasswordForm.newPassword.length < 6) {
      return toast.error('New password must be at least 6 characters');
    }
    try {
      setActionLoading(true);
      const res = await eventService.resetPartnerPassword(selectedPartner.id, {
        newPassword: resetPasswordForm.newPassword
      });
      if (res.data?.success) {
        toast.success(res.data.message || 'Password reset successfully');
        setShowResetPasswordModal(false);
        setSelectedPartner(null);
        setResetPasswordForm({ newPassword: '' });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setActionLoading(false);
    }
  };

  // Toggle Partner Status
  const handleTogglePartner = async (partner) => {
    try {
      setActionLoading(true);
      const res = await eventService.togglePartnerStatus(partner.id);
      if (res.data?.success) {
        toast.success(res.data.message);
        loadData();
      }
    } catch (err) {
      toast.error('Failed to update partner status');
    } finally {
      setActionLoading(false);
    }
  };

  // Confirm and Execute Sleek Deletion
  const confirmExecuteDelete = async () => {
    if (!itemToDelete) return;
    try {
      setActionLoading(true);
      if (itemToDelete.type === 'partner') {
        const res = await eventService.deletePartner(itemToDelete.id);
        if (res.data?.success) {
          toast.success(res.data.message);
        }
      } else if (itemToDelete.type === 'role') {
        const res = await eventService.deleteRole(itemToDelete.id);
        if (res.data?.success) {
          toast.success(res.data.message);
        }
      }
      setShowDeleteConfirmModal(false);
      setItemToDelete(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    } finally {
      setActionLoading(false);
    }
  };

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
    let pwd = '';
    for (let i = 0; i < 10; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pwd;
  };

  const totalEquity = partners.reduce((sum, p) => sum + parseFloat(p.share_percentage || 0), 0);
  const activePartnersCount = partners.filter(p => p.is_active).length;

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800', letterSpacing: '-0.02em' }}>10 Partners & Dynamic Roles Master</h4>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Configure dynamic department roles, add designated partners, and manage separate login access.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button onClick={loadData} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw className={loading ? 'ea-spin' : ''} /> Refresh
          </button>
          {activeTab === 'partners' ? (
            <button
              onClick={() => {
                setShowPassword(false);
                setShowAddPartnerModal(true);
              }}
              className="ea-btn ea-btn-primary"
            >
              <FiPlus /> Add Partner
            </button>
          ) : (
            <button
              onClick={() => setShowAddRoleModal(true)}
              className="ea-btn ea-btn-primary"
            >
              <FiPlus /> Add Dynamic Role
            </button>
          )}
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="ea-kpi-grid" style={{ marginBottom: '20px' }}>
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon" style={{ background: '#ede9fe', color: '#6366f1' }}>
            <FiUsers />
          </div>
          <div>
            <div className="ea-kpi-title">Designated Partners</div>
            <div className="ea-kpi-value">{partners.length} / 10</div>
            <div className="ea-kpi-subtext" style={{ color: '#059669' }}>
              {activePartnersCount} active accounts
            </div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>
            <FiLayers />
          </div>
          <div>
            <div className="ea-kpi-title">Dynamic Roles</div>
            <div className="ea-kpi-value">{roles.length}</div>
            <div className="ea-kpi-subtext">Across company departments</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <FiDollarSign />
          </div>
          <div>
            <div className="ea-kpi-title">Total Allocated Equity</div>
            <div className="ea-kpi-value">{totalEquity}%</div>
            <div className="ea-kpi-subtext">Consolidated partnership share</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
            <FiShield />
          </div>
          <div>
            <div className="ea-kpi-title">Separate Partner Logins</div>
            <div className="ea-kpi-value">{partners.filter(p => p.email).length}</div>
            <div className="ea-kpi-subtext">Individual portal credentials</div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #e2e8f0', marginBottom: '20px' }}>
        <button
          onClick={() => setActiveTab('partners')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: 'none',
            fontSize: '0.92rem',
            fontWeight: activeTab === 'partners' ? '800' : '600',
            color: activeTab === 'partners' ? '#6366f1' : '#64748b',
            borderBottom: activeTab === 'partners' ? '3px solid #6366f1' : '3px solid transparent',
            marginBottom: '-2px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <FiUsers /> 10 Partners Roster ({partners.length})
        </button>

        <button
          onClick={() => setActiveTab('roles')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: 'none',
            fontSize: '0.92rem',
            fontWeight: activeTab === 'roles' ? '800' : '600',
            color: activeTab === 'roles' ? '#6366f1' : '#64748b',
            borderBottom: activeTab === 'roles' ? '3px solid #6366f1' : '3px solid transparent',
            marginBottom: '-2px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <FiBriefcase /> Dynamic Roles & Departments ({roles.length})
        </button>
      </div>

      {/* TAB 1: PARTNERS ROSTER */}
      {activeTab === 'partners' && (
        <div className="ea-card">
          <div className="ea-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h5 style={{ margin: 0 }}>👥 Designated Partners Roster</h5>
            <span className="ea-badge ea-badge-info">{partners.length} / 10 Designated Partners</span>
          </div>

          <div className="ea-table-responsive">
            <table className="ea-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Partner Name & Dynamic Role</th>
                  <th>Department</th>
                  <th>Portal Login (Email)</th>
                  <th>Phone</th>
                  <th>Equity Share</th>
                  <th>Capital Paid</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center', padding: '40px' }}>
                      <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#6366f1' }} />
                    </td>
                  </tr>
                ) : partners.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                      No partners created yet. Click "+ Add Partner" to create the first partner with dynamic role and separate login.
                    </td>
                  </tr>
                ) : (
                  partners.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <strong style={{ fontFamily: 'monospace', fontSize: '0.88rem', color: '#1e293b' }}>
                          {p.partner_code}
                        </strong>
                      </td>
                      <td>
                        <strong style={{ fontSize: '0.92rem', color: '#0f172a', display: 'block' }}>
                          {p.name}
                        </strong>
                        <span className="ea-badge ea-badge-indigo" style={{ marginTop: '3px' }}>
                          {p.designation}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.85rem', color: '#475569', fontWeight: '600' }}>
                          {p.department || 'Operations'}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.82rem', color: '#334155', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <FiMail style={{ color: '#6366f1' }} /> {p.email}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.82rem', color: '#475569', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <FiPhone style={{ color: '#10b981' }} /> {p.phone}
                        </div>
                      </td>
                      <td>
                        <strong style={{ color: '#0f172a' }}>{p.share_percentage}%</strong>
                      </td>
                      <td>
                        <strong style={{ color: '#059669' }}>
                          ₹{parseFloat(p.total_contribution_paid || 0).toLocaleString('en-IN')}
                        </strong>
                      </td>
                      <td>
                        {p.is_active ? (
                          <span className="ea-badge ea-badge-success"><FiCheckCircle /> Active</span>
                        ) : (
                          <span className="ea-badge ea-badge-danger"><FiXCircle /> Inactive</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                          {/* Reset Password */}
                          <button
                            onClick={() => {
                              setSelectedPartner(p);
                              setShowResetPasswordModal(true);
                            }}
                            className="ea-btn ea-btn-sm ea-btn-secondary"
                            title="Reset Portal Password"
                            style={{ padding: '5px 8px', fontSize: '0.78rem' }}
                          >
                            <FiKey /> Login
                          </button>

                          {/* Toggle Active / Inactive */}
                          <button
                            onClick={() => handleTogglePartner(p)}
                            className={`ea-btn ea-btn-sm ${p.is_active ? 'ea-btn-secondary' : 'ea-btn-success'}`}
                            style={{ padding: '5px 8px', fontSize: '0.78rem' }}
                            title={p.is_active ? 'Deactivate Account' : 'Activate Account'}
                          >
                            {p.is_active ? 'Deactivate' : 'Activate'}
                          </button>

                          {/* Sleek Delete */}
                          <button
                            onClick={() => {
                              setItemToDelete({
                                type: 'partner',
                                id: p.id,
                                name: `${p.name} (${p.partner_code})`
                              });
                              setShowDeleteConfirmModal(true);
                            }}
                            className="ea-btn-delete-icon"
                            title="Delete Partner"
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
      )}

      {/* TAB 2: DYNAMIC ROLES & DEPARTMENTS */}
      {activeTab === 'roles' && (
        <div className="ea-card">
          <div className="ea-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h5 style={{ margin: 0 }}>🏷️ Dynamic Roles & Department Responsibilities</h5>
              <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.8rem' }}>
                Define specialized organizational roles (e.g. Sponsorship, Finance, Operations, Logistics) and assign them to partners.
              </p>
            </div>
            <button
              onClick={() => setShowAddRoleModal(true)}
              className="ea-btn ea-btn-sm ea-btn-primary"
            >
              <FiPlus /> New Role
            </button>
          </div>

          <div className="ea-table-responsive">
            <table className="ea-table">
              <thead>
                <tr>
                  <th style={{ width: '60px' }}>#</th>
                  <th>Role Designation</th>
                  <th>Department / Division</th>
                  <th>Scope & Responsibilities</th>
                  <th>Assigned Partners</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>
                      <FiRefreshCw className="ea-spin" style={{ fontSize: '1.8rem', color: '#6366f1' }} />
                    </td>
                  </tr>
                ) : roles.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                      No roles found. Add dynamic roles to categorize executive responsibilities.
                    </td>
                  </tr>
                ) : (
                  roles.map((r, idx) => (
                    <tr key={r.id}>
                      <td>
                        <span style={{ color: '#94a3b8', fontWeight: '700', fontSize: '0.85rem' }}>{idx + 1}</span>
                      </td>
                      <td>
                        <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>{r.role_name}</strong>
                      </td>
                      <td>
                        <span className="ea-badge ea-badge-slate">{r.department}</span>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                          {r.description || 'General executive responsibility within designated department'}
                        </span>
                      </td>
                      <td>
                        <span className="ea-badge ea-badge-indigo">
                          <FiUsers style={{ marginRight: '4px' }} />
                          {r.partners_count || 0} Partner(s)
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => {
                            setItemToDelete({
                              type: 'role',
                              id: r.id,
                              name: `${r.role_name} (${r.department})`
                            });
                            setShowDeleteConfirmModal(true);
                          }}
                          className="ea-btn-delete-icon"
                          title="Delete Role"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD DYNAMIC ROLE */}
      {showAddRoleModal && (
        <div className="ea-modal-backdrop" onClick={() => !actionLoading && setShowAddRoleModal(false)}>
          <div className="ea-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="ea-modal-header">
              <h4>🏷️ Add New Dynamic Role</h4>
              <button
                className="ea-modal-close"
                onClick={() => !actionLoading && setShowAddRoleModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateRole}>
              <div className="ea-modal-body">
                <div className="ea-form-group">
                  <label>Role / Designation Name *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. Sponsorship Partner, Event Production Lead"
                    value={roleForm.roleName}
                    onChange={e => setRoleForm({ ...roleForm, roleName: e.target.value })}
                    required
                  />
                </div>

                <div className="ea-form-group">
                  <label>Department / Organizational Division *</label>
                  <input
                    type="text"
                    className="ea-form-control"
                    placeholder="e.g. Sponsorship & Brand Alliances, Finance, Operations"
                    value={roleForm.department}
                    onChange={e => setRoleForm({ ...roleForm, department: e.target.value })}
                    required
                  />
                </div>

                <div className="ea-form-group">
                  <label>Description & Key Responsibilities</label>
                  <textarea
                    className="ea-form-control"
                    rows="3"
                    placeholder="e.g. Responsible for onboarding brand sponsors, securing sponsorship funds, and handling brand relationships."
                    value={roleForm.description}
                    onChange={e => setRoleForm({ ...roleForm, description: e.target.value })}
                  />
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowAddRoleModal(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-primary"
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Creating...' : 'Create Dynamic Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD PARTNER WITH SEPARATE LOGIN */}
      {showAddPartnerModal && (
        <div className="ea-modal-backdrop" onClick={() => !actionLoading && setShowAddPartnerModal(false)}>
          <div className="ea-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '620px' }}>
            <div className="ea-modal-header">
              <h4>👥 Add Partner & Create Separate Login</h4>
              <button
                className="ea-modal-close"
                onClick={() => !actionLoading && setShowAddPartnerModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePartner}>
              <div className="ea-modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                {/* Personal & Organization Details */}
                <h6 style={{ margin: '0 0 12px 0', color: '#6366f1', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  1. Partner Information & Dynamic Role
                </h6>

                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      className="ea-form-control"
                      placeholder="e.g. Karthik Raja"
                      value={partnerForm.name}
                      onChange={e => setPartnerForm({ ...partnerForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="ea-form-group">
                    <label>Partner Code (Optional)</label>
                    <input
                      type="text"
                      className="ea-form-control"
                      placeholder={`Auto (e.g. PARTNER-${partners.length + 1 < 10 ? '0' + (partners.length + 1) : partners.length + 1})`}
                      value={partnerForm.partnerCode}
                      onChange={e => setPartnerForm({ ...partnerForm, partnerCode: e.target.value })}
                    />
                  </div>
                </div>

                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label>Assign Dynamic Role *</label>
                    <select
                      className="ea-form-control"
                      value={partnerForm.roleId}
                      onChange={handleRoleSelectChange}
                      required
                    >
                      <option value="">-- Choose Dynamic Role --</option>
                      {roles.map(r => (
                        <option key={r.id} value={r.id}>
                          {r.role_name} ({r.department})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="ea-form-group">
                    <label>Department</label>
                    <input
                      type="text"
                      className="ea-form-control"
                      placeholder="e.g. Sponsorship, Finance"
                      value={partnerForm.department}
                      onChange={e => setPartnerForm({ ...partnerForm, department: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="ea-form-row">
                  <div className="ea-form-group">
                    <label>Contact Phone *</label>
                    <input
                      type="tel"
                      className="ea-form-control"
                      placeholder="+91 98401 XXXXX"
                      value={partnerForm.phone}
                      onChange={e => setPartnerForm({ ...partnerForm, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="ea-form-group">
                    <label>Partner Equity Share (%) *</label>
                    <input
                      type="number"
                      step="0.1"
                      className="ea-form-control"
                      placeholder="10"
                      value={partnerForm.sharePercentage}
                      onChange={e => setPartnerForm({ ...partnerForm, sharePercentage: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Separate Login Credentials */}
                <div style={{ marginTop: '16px', padding: '14px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <h6 style={{ margin: '0 0 10px 0', color: '#0f172a', fontWeight: '700', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FiLock style={{ color: '#6366f1' }} /> 2. Separate Partner Portal Login Credentials
                  </h6>
                  <p style={{ margin: '0 0 12px 0', color: '#64748b', fontSize: '0.78rem' }}>
                    The partner will use these credentials to log into their dedicated Partner Portal at <code>/eventpartners/login</code>.
                  </p>

                  <div className="ea-form-group">
                    <label>Login Email / Username *</label>
                    <input
                      type="email"
                      className="ea-form-control"
                      placeholder="e.g. partner5@chithiraicreations.com"
                      value={partnerForm.email}
                      onChange={e => setPartnerForm({ ...partnerForm, email: e.target.value })}
                      required
                    />
                  </div>

                  <div className="ea-form-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <label style={{ margin: 0 }}>Login Password *</label>
                      <button
                        type="button"
                        onClick={() => {
                          const pwd = generateRandomPassword();
                          setPartnerForm(prev => ({ ...prev, password: pwd }));
                          setShowPassword(true);
                        }}
                        style={{ border: 'none', background: 'none', color: '#6366f1', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}
                      >
                        ⚡ 1-Tap Auto Generate
                      </button>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        className="ea-form-control"
                        placeholder="Create partner password"
                        value={partnerForm.password}
                        onChange={e => setPartnerForm({ ...partnerForm, password: e.target.value })}
                        required
                        style={{ paddingRight: '40px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: 'absolute',
                          right: '10px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          border: 'none',
                          background: 'none',
                          color: '#64748b',
                          cursor: 'pointer'
                        }}
                      >
                        {showPassword ? <FiEyeOff /> : <FiEye />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowAddPartnerModal(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-primary"
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Creating Account...' : 'Add Partner & Save Login'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: RESET PARTNER LOGIN PASSWORD */}
      {showResetPasswordModal && selectedPartner && (
        <div className="ea-modal-backdrop" onClick={() => !actionLoading && setShowResetPasswordModal(false)}>
          <div className="ea-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="ea-modal-header">
              <h4>🔑 Reset Partner Portal Password</h4>
              <button
                className="ea-modal-close"
                onClick={() => !actionLoading && setShowResetPasswordModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleResetPassword}>
              <div className="ea-modal-body">
                <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: '700', color: '#0f172a' }}>
                    {selectedPartner.name} ({selectedPartner.partner_code})
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                    Role: <strong>{selectedPartner.designation}</strong> • Dept: <strong>{selectedPartner.department || 'Operations'}</strong>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#334155', marginTop: '4px' }}>
                    Login ID: <code style={{ color: '#6366f1' }}>{selectedPartner.email}</code>
                  </div>
                </div>

                <div className="ea-form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={{ margin: 0 }}>New Portal Password *</label>
                    <button
                      type="button"
                      onClick={() => {
                        const pwd = generateRandomPassword();
                        setResetPasswordForm({ newPassword: pwd });
                        setShowPassword(true);
                      }}
                      style={{ border: 'none', background: 'none', color: '#6366f1', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}
                    >
                      ⚡ Auto Generate
                    </button>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="ea-form-control"
                      placeholder="Enter new partner password"
                      value={resetPasswordForm.newPassword}
                      onChange={e => setResetPasswordForm({ newPassword: e.target.value })}
                      required
                      style={{ paddingRight: '40px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        border: 'none',
                        background: 'none',
                        color: '#64748b',
                        cursor: 'pointer'
                      }}
                    >
                      {showPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="ea-modal-footer">
                <button
                  type="button"
                  className="ea-btn ea-btn-secondary"
                  onClick={() => setShowResetPasswordModal(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ea-btn ea-btn-primary"
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: SLEEK DELETE CONFIRMATION */}
      {showDeleteConfirmModal && itemToDelete && (
        <div className="ea-modal-backdrop" onClick={() => !actionLoading && setShowDeleteConfirmModal(false)}>
          <div className="ea-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div className="ea-modal-header" style={{ borderBottomColor: '#fee2e2' }}>
              <h4 style={{ color: '#b91c1c', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiTrash2 /> Confirm Removal
              </h4>
              <button
                className="ea-modal-close"
                onClick={() => !actionLoading && setShowDeleteConfirmModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="ea-modal-body">
              <p style={{ margin: '0 0 10px 0', fontSize: '0.92rem', color: '#1e293b' }}>
                Are you sure you want to delete <strong>{itemToDelete.name}</strong>?
              </p>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', lineHeight: 1.5 }}>
                {itemToDelete.type === 'partner'
                  ? 'This will deactivate and remove their designated partner profile and login account access.'
                  : 'This role will be deleted. Any partners currently assigned to this role will remain intact.'}
              </p>
            </div>

            <div className="ea-modal-footer">
              <button
                type="button"
                className="ea-btn ea-btn-secondary"
                onClick={() => setShowDeleteConfirmModal(false)}
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ea-btn-delete-sleek"
                onClick={confirmExecuteDelete}
                disabled={actionLoading}
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                {actionLoading ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
