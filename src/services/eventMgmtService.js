import axios from 'axios';

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD
    ? 'https://api.chithiraicreations.in/api'
    : 'http://localhost:8000/api');

const eventApi = axios.create({
  baseURL: `${BASE_URL}/event-mgmt`,
  timeout: 30000,
});

// Attach appropriate token (Admin or Partner based on active context)
eventApi.interceptors.request.use((config) => {
  const adminToken = localStorage.getItem('eventAdminToken');
  const partnerToken = localStorage.getItem('eventPartnerToken');

  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
  const isPartnerRoute = currentPath.includes('/eventpartners') || (config.url && config.url.includes('/partner/'));

  if (isPartnerRoute && partnerToken) {
    config.headers.Authorization = `Bearer ${partnerToken}`;
  } else if (!isPartnerRoute && adminToken) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  } else if (partnerToken) {
    config.headers.Authorization = `Bearer ${partnerToken}`;
  } else if (adminToken) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  }

  return config;
});

// Response interceptor: automatically handle 401/403 session expiration gracefully
eventApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
      if (currentPath.startsWith('/eventadmin') && !currentPath.includes('/login')) {
        localStorage.removeItem('eventAdminToken');
        localStorage.removeItem('eventAdminUser');
        window.location.href = '/eventadmin/login';
      } else if (currentPath.startsWith('/eventpartners') && !currentPath.includes('/login')) {
        localStorage.removeItem('eventPartnerToken');
        localStorage.removeItem('eventPartnerProfile');
        window.location.href = '/eventpartners/login';
      }
    }
    return Promise.reject(error);
  }
);

export const eventService = {
  // Auth
  adminLogin: (email, password) => eventApi.post('/auth/admin-login', { email, password }),
  partnerLogin: (loginId, password) => eventApi.post('/auth/partner-login', { loginId, password }),
  getMe: () => eventApi.get('/auth/me'),

  // Super Admin
  getAdminDashboard: () => eventApi.get('/admin/dashboard'),
  getAllEvents: (params) => eventApi.get('/admin/events', { params }),
  createEvent: (data) => eventApi.post('/admin/events', data),
  updateEventStatus: (id, status, approvalNotes) => eventApi.put(`/admin/events/${id}/status`, { status, approvalNotes }),
  deleteAllEvents: () => eventApi.delete('/admin/events/delete-all'),
  deleteEvent: (id) => eventApi.delete(`/admin/events/${id}`),

  getEventBudgets: (eventId) => eventApi.get(`/admin/budgets/${eventId}`),
  addBudgetCategory: (data) => eventApi.post('/admin/budgets/category', data),

  // Brand Directory (Master Sponsors)
  getAllBrandSponsors: (params) => eventApi.get('/admin/brand-sponsors', { params }),
  createBrandSponsor: (data) => eventApi.post('/admin/brand-sponsors', data),
  updateBrandSponsor: (id, data) => eventApi.put(`/admin/brand-sponsors/${id}`, data),
  deleteBrandSponsor: (id) => eventApi.delete(`/admin/brand-sponsors/${id}`),

  getAllSponsorships: (params) => eventApi.get('/admin/sponsorships', { params }),
  addSponsor: (data) => eventApi.post('/admin/sponsorships', data),
  deleteSponsor: (id) => eventApi.delete(`/admin/sponsorships/${id}`),
  recordSponsorPayment: (data) => eventApi.post('/admin/sponsorship-payments', data),

  getAllContributions: (params) => eventApi.get('/admin/contributions', { params }),
  recordContribution: (data) => eventApi.post('/admin/contributions', data),

  getAllExpenses: (params) => eventApi.get('/admin/expenses', { params }),
  addExpense: (data) => eventApi.post('/admin/expenses', data),
  approveExpense: (id, status, comments) => eventApi.put(`/admin/expenses/${id}/approve`, { status, comments }),

  getAllReimbursements: (params) => eventApi.get('/admin/reimbursements', { params }),
  payReimbursement: (data) => eventApi.post('/admin/reimbursements/pay', data),

  // Emergency Funds (Account Manager / Overall Manager)
  getAllEmergencyFunds: (params) => eventApi.get('/admin/emergency-funds', { params }),
  disburseEmergencyFund: (data) => eventApi.post('/admin/emergency-funds/disburse', data),
  rejectEmergencyFund: (data) => eventApi.post('/admin/emergency-funds/reject', data),
  settleEmergencyFund: (data) => eventApi.post('/admin/emergency-funds/settle', data),
  directIssueEmergencyFund: (data) => eventApi.post('/admin/emergency-funds/direct-issue', data),

  // Partners & Dynamic Roles
  getAllRoles: () => eventApi.get('/admin/roles'),
  createRole: (data) => eventApi.post('/admin/roles', data),
  deleteRole: (id) => eventApi.delete(`/admin/roles/${id}`),

  getAllPartners: () => eventApi.get('/admin/partners'),
  createPartner: (data) => eventApi.post('/admin/partners', data),
  deletePartner: (id) => eventApi.delete(`/admin/partners/${id}`),
  resetPartnerPassword: (id, data) => eventApi.post(`/admin/partners/${id}/reset-password`, data),
  togglePartnerStatus: (id) => eventApi.patch(`/admin/partners/${id}/toggle`),

  getAllTransactions: (params) => eventApi.get('/admin/transactions', { params }),
  getAuditLogs: (params) => eventApi.get('/admin/audit-logs', { params }),
  getReports: () => eventApi.get('/admin/reports'),

  getNotifications: (params) => eventApi.get('/admin/notifications', { params }),
  markNotificationRead: (id) => eventApi.patch(`/notifications/${id}/read`),

  uploadDocument: (data) => eventApi.post('/upload', data),

  // Partner
  getPartnerDashboard: (partnerId) =>
    eventApi.get('/partner/dashboard', { params: { partnerId } }),
  partnerCreateEvent: (data) =>
    eventApi.post('/partner/create-event', data),
  partnerSubmitExpense: (data) =>
    eventApi.post('/partner/submit-expense', data),
  partnerRecordContribution: (data) =>
    eventApi.post('/partner/record-contribution', data),
  partnerGetAllBrandSponsors: (params) =>
    eventApi.get('/partner/brand-sponsors', { params }),
  partnerCreateBrandSponsor: (data) =>
    eventApi.post('/partner/brand-sponsors', data),
  partnerAddSponsor: (data) =>
    eventApi.post('/partner/add-sponsor', data),
  partnerRecordSponsorPayment: (data) =>
    eventApi.post('/partner/record-sponsor-payment', data),
  getPartnerEmergencyFunds: (params) =>
    eventApi.get('/partner/emergency-funds', { params }),
  partnerRequestEmergencyFund: (data) =>
    eventApi.post('/partner/emergency-funds/request', data),
};

export default eventService;
