

import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD
    ? "https://api.chithiraicreations.in/api"
    : "http://localhost:8000/api");

export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");


// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const adminToken = localStorage.getItem("adminToken");
    const eventAdminToken = localStorage.getItem("eventAdminToken");
    const userToken = localStorage.getItem("authToken");
    const currentPath = typeof window !== "undefined" ? window.location.pathname : "";

    if (currentPath.startsWith("/eventadmin") && eventAdminToken) {
      config.headers.Authorization = `Bearer ${eventAdminToken}`;
    } else if (adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    } else if (eventAdminToken) {
      config.headers.Authorization = `Bearer ${eventAdminToken}`;
    } else if (userToken) {
      config.headers.Authorization = `Bearer ${userToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle admin token expiry
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;

      if (currentPath.startsWith("/eventadmin")) {
        localStorage.removeItem("eventAdminToken");
        localStorage.removeItem("eventAdminUser");
        window.location.href = "/eventadmin/login";
      } else if (currentPath.includes("/admin")) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminLoginTime");
        localStorage.removeItem("adminInfo");
        window.location.href = "/admin/login";
      } else {
        localStorage.removeItem("authToken");
        localStorage.removeItem("tokenExpiry");
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  sendOTP: (email) => api.post("/auth/send-otp", { email }),
  verifyOTP: (email, otp) => api.post("/auth/verify-otp", { email, otp }),
  resendOTP: (email) => api.post("/auth/resend-otp", { email }),
    submitSponsorship: (data) => api.post('/sponsorships/submit', data),

};

// Ticket APIs
export const ticketAPI = {
  checkAvailability: () => api.get("/tickets/availability"),
  createOrder: (ticketCount, totalAmount, extraData = {}) =>
    api.post("/tickets/create-order", {   ticketCount,
      ...extraData }),
  getUserTickets: () => api.get("/tickets/my-tickets"),
  getTicketById: (ticketId) => api.get(`/tickets/ticket/${ticketId}`),
};

// Payment APIs
export const paymentAPI = {
  verifyPayment: (paymentData) => api.post("/payments/verify", paymentData),
  getPaymentStatus: (orderId) => api.get(`/payments/status/${orderId}`),
  handlePaymentFailure: (orderId, reason) =>
    api.post("/payments/failure", { orderId, reason }),
};

// Admin APIs
export const adminAPI = {
  // Admin login (email & password - no 2FA needed)
  login: (email, password) =>
    api.post("/admin/auth/login", { email, password }),
  loginStep1: (email, password) =>
    api.post("/admin/auth/login-step1", { email, password }),
  loginStep2: (email, twoFACode) =>
    api.post("/admin/auth/login-step2", { email, twoFACode }),

  // Profile & settings
  getProfile: () => api.get("/admin/profile"),
  changePassword: (currentPassword, newPassword) =>
    api.post("/admin/change-password", { currentPassword, newPassword }),

  // Dashboard
  getStats: () => api.get("/admin/stats"),
  getAdminStats: () => api.get("/admin/profile/stats"),

  // Ticket management
  getAllTickets: (
    page = 1,
    limit = 50,
    status = "all",
    paymentMethod = "all"
  ) =>
    api.get(
      `/admin/tickets?page=${page}&limit=${limit}&status=${status}&paymentMethod=${paymentMethod}`
    ),

  searchTickets: (query) =>
    api.get(`/admin/tickets/search?query=${encodeURIComponent(query)}`),

  getTicketDetails: (ticketId) => api.get(`/admin/tickets/${ticketId}`),

  verifyTicket: (ticketId, status, verificationMethod = "qr_scan") =>
    api.post("/admin/verify-ticket", { ticketId, status, verificationMethod }),

  // Manual ticket creation
  createManualTicket: (ticketData) =>
    api.post("/admin/tickets/manual", ticketData),

  // Admin management (super admin only)
  
  getAllAdmins: () => api.get("/admin/admins"),
  createAdmin: (adminData) => api.post("/admin/management/create", adminData),
  toggleAdminStatus: (adminId, isActive) =>
    api.put(`/admin/management/${adminId}/status`, { isActive }),
  resend2FA: (adminId) => api.post(`/admin/management/${adminId}/resend-2fa`),


  //     // Sponsorship Management
    getSponsorships: (params) => api.get(`/admin/sponsorships?${params}`),
    getSponsorshipById: (id) => api.get(`/admin/sponsorships/${id}`),
    updateSponsorshipStatus: (id, data) => api.put(`/admin/sponsorships/${id}/status`, data),
    assignSponsorship: (id, data) => api.put(`/admin/sponsorships/${id}/assign`, data),
    exportSponsorships: (params) => api.get(`/admin/sponsorships/export/csv?${params}`),
    getSponsorshipStats: () => api.get('/admin/sponsorships/stats/dashboard'),

};

// Diwali Contest API
export const diwaliAPI = {
  getRegistrations: (params) => api.get("/diwali/registrations", { params }),
  getStats: () => api.get("/diwali/stats"),
  verifyParticipant: (id, data = {}) => api.post(`/diwali/verify/${id}`, data),
  resendToken: (id) => api.post(`/diwali/resend-token/${id}`),
  deleteRegistration: (id) => api.delete(`/diwali/registration/${id}`),
  updateRegistration: (id, data) => {
    if (data instanceof FormData) {
      return api.put(`/diwali/registration/${id}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }
    return api.put(`/diwali/registration/${id}`, data);
  },
  adminRegister: (formData) =>
    api.post("/diwali/admin-register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getScores: (params) => api.get("/diwali/scores", { params }),
  updateScore: (id, data) => api.put(`/diwali/score/${id}`, data),
  resetScore: (id) => api.delete(`/diwali/score/${id}`),
  toggleNotParticipated: (id, notParticipated) =>
    api.put(`/diwali/registration/${id}/not-participated`, { notParticipated }),
};

// Phone Inquiries & Leads API
export const inquiryAPI = {
  getAll: (params) => api.get("/inquiries", { params }),
  getStats: (params) => api.get("/inquiries/stats", { params }),
  create: (data) => api.post("/inquiries", data),
  updateStatus: (id, status) => api.patch(`/inquiries/${id}/status`, { status }),
  update: (id, data) => api.put(`/inquiries/${id}`, data),
  logCall: (id, data = {}) => api.post(`/inquiries/${id}/log-call`, data),
  delete: (id) => api.delete(`/inquiries/${id}`),
};

// Helper function to get admin info
export const getAdminInfo = () => {
  try {
    return JSON.parse(localStorage.getItem("adminInfo") || "{}");
  } catch (error) {
    return {};
  }
};

// Helper function to check if user is admin
export const isAdmin = () => {
  return !!localStorage.getItem("adminToken");
};

// Helper function to check if user is super admin
export const isSuperAdmin = () => {
  const adminInfo = getAdminInfo();
  return adminInfo.role === "super_admin";
};

// services/apiService.js - Add this to your exports
export const submitSponsorship = (data) =>
  api.post("/sponsorships/submit", data);

// Helper function to check token expiry
export const isTokenValid = () => {
  const adminToken = localStorage.getItem("adminToken");
  const loginTime = localStorage.getItem("adminLoginTime");

  if (!adminToken || !loginTime) {
    return false;
  }

  const loginDate = new Date(loginTime);
  const now = new Date();
  const hoursDiff = (now - loginDate) / (1000 * 60 * 60);

  // Token valid for 8 hours
  return hoursDiff < 8;
};

// Welcome 2027 Admin Manual Ticketing & Records API
export const welcome2027API = {
  getPricingConfig: () => api.get("/welcome2027/pricing-config"),
  getRegistrations: (params = {}) => api.get("/welcome2027/registrations", { params }),
  createRegistration: (data) => api.post("/welcome2027/registrations", data),
  batchCheckIn: (bookingId, payload) =>
    api.post(`/welcome2027/registrations/${encodeURIComponent(bookingId)}/checkin`, payload),
  sendQrEmail: (bookingId, emailOverride) =>
    api.post(`/welcome2027/registrations/${encodeURIComponent(bookingId)}/send-qr`, {
      ...(emailOverride ? { emailOverride } : {}),
    }),
  updateStatus: (bookingId, payload) =>
    api.patch(`/welcome2027/registrations/${encodeURIComponent(bookingId)}/status`, payload),
  deleteRegistration: (bookingId) =>
    api.delete(`/welcome2027/registrations/${encodeURIComponent(bookingId)}`),
  verifyBooking: async (bookingId) => {
    const res = await fetch(
      `${API_BASE_URL}/welcome2027/verify/${encodeURIComponent(bookingId)}`,
      { mode: "cors", credentials: "omit" }
    );
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data?.message || "Failed to verify booking");
      err.response = { status: res.status, data };
      throw err;
    }
    return { data };
  },
  verifyEncryptedPass: async (encryptedToken) => {
    const res = await fetch(
      `${API_BASE_URL}/welcome2027/verify?a=${encodeURIComponent(encryptedToken)}`,
      { mode: "cors", credentials: "omit" }
    );
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data?.message || "Failed to verify booking");
      err.response = { status: res.status, data };
      throw err;
    }
    return { data };
  },
};

export default api;

// services/apiService.js
// export const adminAPI = {
//     // ... existing methods ...


//     // Public sponsorship submission
//     submitSponsorship: (data) => api.post('/sponsorships/submit', data),
// };
