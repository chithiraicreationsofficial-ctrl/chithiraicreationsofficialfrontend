import "./App.css";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Landing from "./pages/Landing";
import AboutPage from "./pages/AboutPage";
import EventsPage from "./pages/EventsPage";
import AdminLogin from "./pages/Admin/AdminLogin";
import AdminLayout from "./pages/Admin/AdminLayout";
import AdminRoute from "./pages/Admin/AdminRoute";
import Dashboard from "./pages/Admin/Dashboard";
import AllTickets from "./pages/Admin/AllTickets";
import TicketVerification from "./pages/Admin/TicketVerification";
import AdminProfile from "./pages/Admin/ChangePassword";
import ManualTicketEntry from "./pages/Admin/ManualTicketEntry";
import AdminManagement from "./pages/Admin/AdminManagement";
import AdminSponsorshipManagement from "./pages/Admin/AdminSponsorshipManagement";
import Payments from "./pages/Admin/Payments";
import Analytics from "./pages/Admin/Analytics";
import Manualverify from "./pages/Admin/Manualverify";
import DiwaliRegistrations from "./pages/Admin/DiwaliRegistrations";
import DiwaliDashboard from "./pages/Admin/DiwaliDashboard";
import InquiryList from "./pages/Admin/InquiryList";
import ScoreCard from "./pages/Admin/ScoreCard";
import Welcome2027ManualEntry from "./pages/Admin/Welcome2027ManualEntry";
import Welcome2027Registrations from "./pages/Admin/Welcome2027Registrations";
import Welcome2027Dashboard from "./pages/Admin/Welcome2027Dashboard";
import { ToastContainer } from "react-toastify";
import { Toaster } from "react-hot-toast";
import { Navigate } from "react-router-dom";

// Event Super Admin Portal Imports
import EventAdminLogin from "./pages/EventAdmin/EventAdminLogin";
import EventAdminLayout from "./pages/EventAdmin/EventAdminLayout";
import EventAdminDashboard from "./pages/EventAdmin/EventAdminDashboard";
import EventAdminEvents from "./pages/EventAdmin/EventAdminEvents";
import EventAdminBudgets from "./pages/EventAdmin/EventAdminBudgets";
import EventAdminSponsorships from "./pages/EventAdmin/EventAdminSponsorships";
import EventAdminContributions from "./pages/EventAdmin/EventAdminContributions";
import EventAdminExpenses from "./pages/EventAdmin/EventAdminExpenses";
import EventAdminReimbursements from "./pages/EventAdmin/EventAdminReimbursements";
import EventAdminPartners from "./pages/EventAdmin/EventAdminPartners";
import EventAdminBrandDirectory from "./pages/EventAdmin/EventAdminBrandDirectory";
import EventAdminTransactions from "./pages/EventAdmin/EventAdminTransactions";
import EventAdminAuditLogs from "./pages/EventAdmin/EventAdminAuditLogs";
import EventAdminReports from "./pages/EventAdmin/EventAdminReports";
import EventAdminEmergencyFunds from "./pages/EventAdmin/EventAdminEmergencyFunds";

// Event Partner Portal Imports
import EventPartnerLogin from "./pages/EventPartner/EventPartnerLogin";
import EventPartnerLayout from "./pages/EventPartner/EventPartnerLayout";
import EventPartnerDashboard from "./pages/EventPartner/EventPartnerDashboard";
import EventPartnerEvents from "./pages/EventPartner/EventPartnerEvents";
import EventPartnerBudgets from "./pages/EventPartner/EventPartnerBudgets";
import EventPartnerBrandDirectory from "./pages/EventPartner/EventPartnerBrandDirectory";
import EventPartnerSponsorships from "./pages/EventPartner/EventPartnerSponsorships";
import EventPartnerContributions from "./pages/EventPartner/EventPartnerContributions";
import EventPartnerExpenses from "./pages/EventPartner/EventPartnerExpenses";
import EventPartnerReimbursements from "./pages/EventPartner/EventPartnerReimbursements";
import EventPartnerEmergencyFunds from "./pages/EventPartner/EventPartnerEmergencyFunds";

function App() {
  return (
    <>
      <BrowserRouter>
        <ToastContainer />
        <Toaster position="top-right" reverseOrder={false} />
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
            {/* <Route path="inquiries" element={<InquiryList />} /> */}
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
      </BrowserRouter>
    </>
  );
}

export default App;
