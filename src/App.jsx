import "./App.css";
import React, { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { Toaster } from "react-hot-toast";

const Landing = lazy(() => import("./pages/Landing"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const EventsPage = lazy(() => import("./pages/EventsPage"));
const AdminLogin = lazy(() => import("./pages/Admin/AdminLogin"));
const AdminLayout = lazy(() => import("./pages/Admin/AdminLayout"));
const AdminRoute = lazy(() => import("./pages/Admin/AdminRoute"));
const AllTickets = lazy(() => import("./pages/Admin/AllTickets"));
const TicketVerification = lazy(() => import("./pages/Admin/TicketVerification"));
const AdminProfile = lazy(() => import("./pages/Admin/ChangePassword"));
const ManualTicketEntry = lazy(() => import("./pages/Admin/ManualTicketEntry"));
const AdminManagement = lazy(() => import("./pages/Admin/AdminManagement"));
const AdminSponsorshipManagement = lazy(() => import("./pages/Admin/AdminSponsorshipManagement"));
const Payments = lazy(() => import("./pages/Admin/Payments"));
const Manualverify = lazy(() => import("./pages/Admin/Manualverify"));
const InquiryList = lazy(() => import("./pages/Admin/InquiryList"));
const Welcome2027ManualEntry = lazy(() => import("./pages/Admin/Welcome2027ManualEntry"));
const Welcome2027Registrations = lazy(() => import("./pages/Admin/Welcome2027Registrations"));
const Welcome2027Dashboard = lazy(() => import("./pages/Admin/Welcome2027Dashboard"));

// Event Super Admin Portal Lazy Imports
const EventAdminLogin = lazy(() => import("./pages/EventAdmin/EventAdminLogin"));
const EventAdminLayout = lazy(() => import("./pages/EventAdmin/EventAdminLayout"));
const EventAdminDashboard = lazy(() => import("./pages/EventAdmin/EventAdminDashboard"));
const EventAdminEvents = lazy(() => import("./pages/EventAdmin/EventAdminEvents"));
const EventAdminBudgets = lazy(() => import("./pages/EventAdmin/EventAdminBudgets"));
const EventAdminSponsorships = lazy(() => import("./pages/EventAdmin/EventAdminSponsorships"));
const EventAdminContributions = lazy(() => import("./pages/EventAdmin/EventAdminContributions"));
const EventAdminExpenses = lazy(() => import("./pages/EventAdmin/EventAdminExpenses"));
const EventAdminReimbursements = lazy(() => import("./pages/EventAdmin/EventAdminReimbursements"));
const EventAdminPartners = lazy(() => import("./pages/EventAdmin/EventAdminPartners"));
const EventAdminBrandDirectory = lazy(() => import("./pages/EventAdmin/EventAdminBrandDirectory"));
const EventAdminTransactions = lazy(() => import("./pages/EventAdmin/EventAdminTransactions"));
const EventAdminAuditLogs = lazy(() => import("./pages/EventAdmin/EventAdminAuditLogs"));
const EventAdminReports = lazy(() => import("./pages/EventAdmin/EventAdminReports"));
const EventAdminEmergencyFunds = lazy(() => import("./pages/EventAdmin/EventAdminEmergencyFunds"));

// Event Partner Portal Lazy Imports
const EventPartnerLogin = lazy(() => import("./pages/EventPartner/EventPartnerLogin"));
const EventPartnerLayout = lazy(() => import("./pages/EventPartner/EventPartnerLayout"));
const EventPartnerDashboard = lazy(() => import("./pages/EventPartner/EventPartnerDashboard"));
const EventPartnerEvents = lazy(() => import("./pages/EventPartner/EventPartnerEvents"));
const EventPartnerBudgets = lazy(() => import("./pages/EventPartner/EventPartnerBudgets"));
const EventPartnerBrandDirectory = lazy(() => import("./pages/EventPartner/EventPartnerBrandDirectory"));
const EventPartnerSponsorships = lazy(() => import("./pages/EventPartner/EventPartnerSponsorships"));
const EventPartnerContributions = lazy(() => import("./pages/EventPartner/EventPartnerContributions"));
const EventPartnerExpenses = lazy(() => import("./pages/EventPartner/EventPartnerExpenses"));
const EventPartnerReimbursements = lazy(() => import("./pages/EventPartner/EventPartnerReimbursements"));
const EventPartnerEmergencyFunds = lazy(() => import("./pages/EventPartner/EventPartnerEmergencyFunds"));

const RouteFallback = () => (
  <div
    style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#2b060b",
      color: "#fde68a",
      fontWeight: 800,
      fontSize: "1rem",
    }}
  >
    Loading...
  </div>
);

function App() {
  return (
    <>
      <BrowserRouter>
        <ToastContainer />
        <Toaster position="top-right" reverseOrder={false} />
        <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="readyamamaey" element={<Manualverify />} />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            {/* <Route path="dashboard" element={<Dashboard />} /> */}
            {/* <Route path="diwali-registrations" element={<DiwaliRegistrations />} /> */}
            {/* <Route path="score-card" element={<ScoreCard />} /> */}
            <Route path="inquiries" element={<InquiryList />} />
            <Route path="tickets" element={<AllTickets />} />
            <Route path="verification" element={<TicketVerification />} />
            <Route path="payments" element={<Payments />} />
            {/* <Route path="analytics" element={<Analytics />} /> */}
            <Route path="dashboard" element={<Welcome2027Dashboard />} />
            {/* <Route path="diwali-dashboard" element={<DiwaliDashboard />} /> */}
            <Route path="readyamamaey" element={<Manualverify />} />

            <Route path="profile" element={<AdminProfile />} />
            <Route path="manage-admins" element={<AdminManagement />} />

            <Route path="manual-entry" element={<Welcome2027ManualEntry />} />
            <Route path="welcome2027-entry" element={<Welcome2027ManualEntry />} />
            <Route path="welcome2027-registrations" element={<Welcome2027Registrations />} />
            <Route path="legacy-manual-entry" element={<ManualTicketEntry />} />
            <Route path="sponsorships" element={<AdminSponsorshipManagement />} />

            <Route index element={<Navigate to="/admin/dashboard" replace />} />
          </Route>

          {/* ========================================================
              EVENT SUPER ADMIN PORTAL ROUTES (/eventadmin)
              ======================================================== */}
          <Route path="/eventadmin/login" element={<EventAdminLogin />} />
          <Route path="/eventadmin" element={<EventAdminLayout />}>
            <Route path="dashboard" element={<EventAdminDashboard />} />
            <Route path="events" element={<EventAdminEvents />} />
            <Route path="budgets" element={<EventAdminBudgets />} />
            <Route path="brand-directory" element={<Navigate to="/eventadmin/sponsorships" replace />} />
            <Route path="sponsorships" element={<EventAdminSponsorships />} />
            <Route path="contributions" element={<EventAdminContributions />} />
            <Route path="expenses" element={<EventAdminExpenses />} />
            <Route path="reimbursements" element={<EventAdminReimbursements />} />
            <Route path="emergency-funds" element={<EventAdminEmergencyFunds />} />
            <Route path="partners" element={<EventAdminPartners />} />
            <Route path="transactions" element={<EventAdminTransactions />} />
            <Route path="audit-logs" element={<EventAdminAuditLogs />} />
            <Route path="reports" element={<EventAdminReports />} />
            <Route path="welcome2027-entry" element={<Welcome2027ManualEntry />} />
            <Route path="welcome2027-registrations" element={<Welcome2027Registrations />} />
            <Route index element={<Navigate to="/eventadmin/dashboard" replace />} />
          </Route>

          {/* ========================================================
              EVENT PARTNERS PORTAL ROUTES (/eventpartners)
              ======================================================== */}
          <Route path="/eventpartners/login" element={<EventPartnerLogin />} />
          <Route path="/eventpartners" element={<EventPartnerLayout />}>
            <Route path="dashboard" element={<EventPartnerDashboard />} />
            <Route path="events" element={<EventPartnerEvents />} />
            <Route path="budgets" element={<EventPartnerBudgets />} />
            <Route path="brand-directory" element={<Navigate to="/eventpartners/sponsorships" replace />} />
            <Route path="sponsorships" element={<EventPartnerSponsorships />} />
            <Route path="contributions" element={<EventPartnerContributions />} />
            <Route path="expenses" element={<EventPartnerExpenses />} />
            <Route path="reimbursements" element={<EventPartnerReimbursements />} />
            <Route path="emergency-funds" element={<EventPartnerEmergencyFunds />} />
            <Route index element={<Navigate to="/eventpartners/dashboard" replace />} />
          </Route>
        </Routes>
        </Suspense>
      </BrowserRouter>
    </>
  );
}

export default App;
