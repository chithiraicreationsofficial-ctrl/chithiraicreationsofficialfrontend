import React, { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FiCheckCircle,
  FiCopy,
  FiDownload,
  FiEye,
  FiFileText,
  FiFilter,
  FiMail,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";
import { API_ORIGIN, welcome2027API } from "../../services/apiService";
import { copyTextToClipboard, downloadExcelFile } from "../../utils/exportExcel";
import { downloadWelcome2027TicketPdf } from "../../utils/welcome2027TicketPdf";
import "./Welcome2027.css";

const formatINR = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export default function Welcome2027Registrations() {
  const navigate = useNavigate();
  const location = useLocation();
  const isEventAdmin = location.pathname.startsWith("/eventadmin");
  const entryRoute = isEventAdmin
    ? "/eventadmin/welcome2027-entry"
    : "/admin/welcome2027-entry";

  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState({});
  const [filteredStats, setFilteredStats] = useState({});
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: "",
    guestType: "all",
    pricingTier: "all",
    paymentMethod: "all",
    paymentStatus: "all",
    entryStatus: "all",
    emailStatus: "all",
    dateFrom: "",
    dateTo: "",
  });

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [emailOverride, setEmailOverride] = useState("");
  const [sendingId, setSendingId] = useState(null);
  const [pdfDownloadingId, setPdfDownloadingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [checkInTarget, setCheckInTarget] = useState(null);
  const [batchAdults, setBatchAdults] = useState(0);
  const [batchKids, setBatchKids] = useState(0);
  const [batchNote, setBatchNote] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const loadRegistrations = useCallback(async (activeFilters = filters) => {
    setLoading(true);
    try {
      const cleanParams = {};
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v && v !== "all") cleanParams[k] = v;
      });
      const res = await welcome2027API.getRegistrations(cleanParams);
      if (res.data?.success) {
        setRegistrations(res.data.data.registrations || []);
        setStats(res.data.data.stats || {});
        setFilteredStats(res.data.data.filteredStats || {});
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load registrations");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    setCurrentPage(1);
    const delay = filters.search.trim() ? 280 : 0;
    const timer = setTimeout(() => {
      loadRegistrations(filters);
    }, delay);
    return () => clearTimeout(timer);
  }, [filters, loadRegistrations]);

  const totalItems = registrations.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedRows = registrations.slice(startIdx, startIdx + pageSize);

  const resetFilters = () => {
    setFilters({
      search: "",
      guestType: "all",
      pricingTier: "all",
      paymentMethod: "all",
      paymentStatus: "all",
      entryStatus: "all",
      emailStatus: "all",
      dateFrom: "",
      dateTo: "",
    });
  };

  const handleSendQrEmail = async (booking, customEmail = "") => {
    setSendingId(booking.booking_id);
    try {
      const res = await welcome2027API.sendQrEmail(booking.booking_id, customEmail);
      if (res.data?.success) {
        const updated = res.data.data?.booking;
        toast.success(res.data.message || `QR sent for ${booking.booking_id}`);
        setRegistrations((prev) =>
          prev.map((r) => (r.booking_id === booking.booking_id ? updated : r))
        );
        if (selectedBooking?.booking_id === booking.booking_id) {
          setSelectedBooking(updated);
        }
        loadRegistrations(filters);
      } else {
        toast.error(res.data?.message || "Failed to send QR email");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Email send error");
    } finally {
      setSendingId(null);
    }
  };

  const handleStatusChange = async (bookingId, patch) => {
    try {
      const res = await welcome2027API.updateStatus(bookingId, patch);
      if (res.data?.success) {
        toast.success("Booking status updated");
        loadRegistrations(filters);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Status update failed");
    }
  };

  const handleBatchCheckInSubmit = async (e) => {
    e.preventDefault();
    if (!checkInTarget) return;
    if (batchAdults + batchKids <= 0) {
      toast.error("Select at least 1 Adult or Kid to check in");
      return;
    }
    try {
      const res = await welcome2027API.batchCheckIn(checkInTarget.booking_id, {
        enterAdults: batchAdults,
        enterKids: batchKids,
        note: batchNote.trim(),
      });
      if (res.data?.success) {
        toast.success(res.data.message);
        setCheckInTarget(null);
        loadRegistrations(filters);
      } else {
        toast.error(res.data?.message || "Check-in failed");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to record batch check-in");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await welcome2027API.deleteRegistration(deleteTarget.booking_id);
      if (res.data?.success) {
        toast.success(`Deleted ${deleteTarget.booking_id}`);
        setDeleteTarget(null);
        loadRegistrations(filters);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const downloadQR = (booking) => {
    if (!booking?.qr_code) return;
    const link = document.createElement("a");
    link.href = booking.qr_code;
    link.download = `${booking.booking_id}-qr.png`;
    link.click();
  };

  const handleDownloadTicketPdf = async (booking) => {
    if (!booking?.booking_id) return;
    setPdfDownloadingId(booking.booking_id);
    try {
      await downloadWelcome2027TicketPdf(booking);
      toast.success(`Downloaded ${booking.booking_id} VIP Pass PDF`);
    } catch (err) {
      toast.error(err?.message || "Failed to generate ticket PDF");
    } finally {
      setPdfDownloadingId(null);
    }
  };

  const getExportTableData = () => {
    const headers = [
      "Booking ID",
      "Name",
      "Email",
      "Phone",
      "Guest Category",
      "Adults (12+)",
      "Kids (4-11 @ Rate)",
      "Kids (Below 4 Free)",
      "Total Kids",
      "Total Guests",
      "Pricing Tier",
      "Adult Rate",
      "Kids 4-11 Rate",
      "Base Amount",
      "Discount %",
      "Discount Amount",
      "Taxable Amount",
      "GST %",
      "GST Amount",
      "Total Amount",
      "Payment Method",
      "Payment Status",
      "Entry Status",
      "Email Sent",
      "Created By",
      "Created At",
    ];

    const rows = registrations.map((r) => [
      r.booking_id,
      r.name,
      r.email || "",
      r.phone,
      r.guest_type,
      r.adult_count,
      r.paid_kids_count ?? 0,
      r.free_kids_count ?? r.kids_count,
      r.kids_count,
      r.total_headcount,
      r.pricing_tier,
      r.unit_price,
      r.kids_unit_price ?? 799,
      r.base_amount,
      r.discount_percent,
      r.discount_amount,
      r.taxable_amount,
      r.gst_percent,
      r.gst_amount,
      r.total_amount,
      r.payment_method,
      r.payment_status,
      r.entry_status,
      r.email_sent ? "Yes" : "No",
      r.created_by || "",
      r.created_at ? new Date(r.created_at).toLocaleString("en-IN") : "",
    ]);

    return { headers, rows };
  };

  const exportCSV = () => {
    const { headers, rows } = getExportTableData();

    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `welcome2027-registrations-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportExcel = () => {
    if (!registrations.length) return;
    const { headers, rows } = getExportTableData();
    downloadExcelFile({
      filename: `welcome2027-registrations-${new Date().toISOString().split("T")[0]}.xls`,
      sheetName: "Registrations",
      headers,
      rows,
    });
    toast.success("Excel file downloaded");
  };

  const handleCopyRow = async (row) => {
    const text = `${row.booking_id} | ${row.name} | ${row.phone}${row.email ? ` | ${row.email}` : ""} | Guests: ${row.total_headcount} (${row.adult_count}A/${row.kids_count}K) | ${formatINR(row.total_amount)} | ${row.payment_status}`;
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(row.booking_id);
      toast.success(`Copied ${row.booking_id}`);
      setTimeout(() => setCopiedId(null), 2000);
    } else {
      toast.error("Copy failed");
    }
  };

  const handleCopyAll = async () => {
    if (!registrations.length) return;
    const text = registrations
      .map(
        (r, i) =>
          `${i + 1}. ${r.booking_id} | ${r.name} | ${r.phone} | Guests: ${r.total_headcount} | ${formatINR(r.total_amount)} | ${r.payment_status}`
      )
      .join("\n");
    const ok = await copyTextToClipboard(text);
    if (ok) {
      toast.success(`Copied ${registrations.length} registration(s)`);
    } else {
      toast.error("Copy failed");
    }
  };

  return (
    <div className="w27-page">
      {/* Header */}
      <div className="w27-header">
        <div className="w27-header-title">
          <h2>📋 Welcome 2027 Registration Records</h2>
          <p>
            Manage manual bookings, GST &amp; discount invoices, filters, QR pass dispatch &amp; check-ins
          </p>
        </div>

        <div className="w27-header-actions">
          <button
            type="button"
            className="w27-btn w27-btn-secondary"
            onClick={() => loadRegistrations(filters)}
            disabled={loading}
          >
            <FiRefreshCw /> Refresh
          </button>
          <button
            type="button"
            className="w27-btn w27-btn-secondary"
            onClick={handleCopyAll}
            disabled={registrations.length === 0}
          >
            <FiCopy /> Copy List
          </button>
          <button
            type="button"
            className="w27-btn w27-btn-secondary"
            onClick={exportCSV}
            disabled={registrations.length === 0}
          >
            <FiDownload /> Export CSV
          </button>
          <button
            type="button"
            className="w27-btn w27-btn-success"
            onClick={exportExcel}
            disabled={registrations.length === 0}
          >
            <FiDownload /> Download Excel
          </button>
          <button
            type="button"
            className="w27-btn w27-btn-primary"
            onClick={() => navigate(entryRoute)}
          >
            <FiPlus /> New Manual Entry
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="w27-kpi-grid">
        <div className="w27-kpi-card">
          <small>Total Tickets</small>
          <strong>{stats.paidHeadcount || 0}</strong>
          <div className="w27-kpi-sub">
            {stats.paidBookings || 0} Bookings • {stats.paidAdults || 0} Adults
            <br />
            {stats.paidKids4To11 || 0} Paid Kids • {stats.paidBelow4Kids || 0} Free Kids (Filtered: {filteredStats.paidHeadcount || 0})
          </div>
        </div>
        <div className="w27-kpi-card">
          <small>Total Collection</small>
          <strong style={{ color: "#059669" }}>{formatINR(stats.totalRevenue)}</strong>
          <div className="w27-kpi-sub">
            GST: {formatINR(stats.totalGst)} • Disc: {formatINR(stats.totalDiscount)}
          </div>
        </div>
        <div className="w27-kpi-card">
          <small>Free Passes</small>
          <strong style={{ color: "#047857" }}>{stats.freePassHeadcount || 0}</strong>
          <div className="w27-kpi-sub">
            {stats.freePassBookings || 0} Passes • Entered: {stats.freePassEntered || 0} / {stats.freePassHeadcount || 0}
          </div>
        </div>
        <div className="w27-kpi-card">
          <small>Guests Entered</small>
          <strong>
            {stats.paidGuestsEntered || 0} / {stats.paidHeadcount || 0}
          </strong>
          <div className="w27-kpi-sub">
            Excl. Free Pass • Full: {stats.paidAttendedCount || 0}
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="w27-filters-card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "10px",
          }}
        >
          <strong style={{ fontSize: "0.86rem", color: "#334155", display: "flex", alignItems: "center", gap: "6px" }}>
            <FiFilter /> Filter Registration Records
          </strong>
          <button type="button" className="w27-btn w27-btn-secondary w27-btn-sm" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>

        <div className="w27-filters-grid">
          <div className="w27-filter-item search-span-2">
            <label>Search Booking ID / Name / Email / Phone</label>
            <div style={{ position: "relative" }}>
              <FiSearch
                style={{
                  position: "absolute",
                  left: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#64748b",
                }}
              />
              <input
                type="text"
                className="w27-input"
                style={{ paddingLeft: "32px" }}
                placeholder="readyahmamae202701001, name, mobile..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>
          </div>

          <div className="w27-filter-item">
            <label>Adult / Kids</label>
            <select
              className="w27-select"
              value={filters.guestType}
              onChange={(e) => setFilters({ ...filters, guestType: e.target.value })}
            >
              <option value="all">All Guests</option>
              <option value="Adult">Adult Only</option>
              <option value="Kids">Kids Only</option>
              <option value="Adult & Kids">Adult &amp; Kids</option>
              <option value="has_kids">Includes Kids</option>
            </select>
          </div>

          <div className="w27-filter-item">
            <label>Pricing Tier</label>
            <select
              className="w27-select"
              value={filters.pricingTier}
              onChange={(e) => setFilters({ ...filters, pricingTier: e.target.value })}
            >
              <option value="all">All Tiers</option>
              <option value="standard">1–9 Adults (₹1,999)</option>
              <option value="group10">Group 10+ (₹1,800)</option>
              <option value="group20">Group 20+ (₹1,700)</option>
              <option value="kids_799">Kids 4–11 (₹799)</option>
              <option value="kids_free">Kids Below 4 (Free)</option>
              <option value="free_pass">Free Pass (₹0)</option>
              <option value="custom">Custom Rate</option>
            </select>
          </div>

          <div className="w27-filter-item">
            <label>Payment</label>
            <select
              className="w27-select"
              value={filters.paymentStatus}
              onChange={(e) => setFilters({ ...filters, paymentStatus: e.target.value })}
            >
              <option value="all">All Status</option>
              <option value="PAID">PAID</option>
              <option value="PENDING">PENDING</option>
            </select>
          </div>

          <div className="w27-filter-item">
            <label>Method</label>
            <select
              className="w27-select"
              value={filters.paymentMethod}
              onChange={(e) => setFilters({ ...filters, paymentMethod: e.target.value })}
            >
              <option value="all">All Methods</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>

          <div className="w27-filter-item">
            <label>Entry Status</label>
            <select
              className="w27-select"
              value={filters.entryStatus}
              onChange={(e) => setFilters({ ...filters, entryStatus: e.target.value })}
            >
              <option value="all">All</option>
              <option value="BOOKED">BOOKED</option>
              <option value="PARTIAL">PARTIAL</option>
              <option value="ATTENDED">ATTENDED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          <div className="w27-filter-item">
            <label>QR Email</label>
            <select
              className="w27-select"
              value={filters.emailStatus}
              onChange={(e) => setFilters({ ...filters, emailStatus: e.target.value })}
            >
              <option value="all">All</option>
              <option value="sent">Sent</option>
              <option value="pending">Not Sent / Failed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Registrations Table */}
      <div className="w27-table-card">
        <div className="w27-table-scroll">
          <table className="w27-table">
            <thead>
              <tr>
                <th>Booking ID &amp; Date</th>
                <th>Guest Contact</th>
                <th>Adults / Kids</th>
                <th>Tier &amp; Billing (Disc + GST)</th>
                <th>Payment &amp; Entry</th>
                <th>QR &amp; Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", padding: "36px", color: "#64748b" }}>
                    Loading Welcome 2027 registrations...
                  </td>
                </tr>
              ) : paginatedRows.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", padding: "36px", color: "#64748b" }}>
                    No registration records match the selected filters.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((row) => (
                  <tr key={row.booking_id}>
                    <td>
                      <span className="w27-id-mono">{row.booking_id}</span>
                      <div style={{ fontSize: "0.73rem", color: "#64748b", marginTop: "6px", whiteSpace: "nowrap" }}>
                        {row.created_at ? new Date(row.created_at).toLocaleString("en-IN") : ""}
                      </div>
                      <div style={{ fontSize: "0.71rem", color: "#94a3b8" }}>
                        By: {row.created_by || "Admin"}
                      </div>
                    </td>

                    <td>
                      <strong style={{ fontSize: "0.9rem", display: "block", marginBottom: "2px" }}>{row.name}</strong>
                      <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "0.8rem", color: "#334155", whiteSpace: "nowrap" }}>
                        <span>📞</span>
                        <span>{row.phone}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "flex-start", gap: "5px", fontSize: "0.78rem", color: "#475569", marginTop: "2px" }}>
                        <span style={{ flexShrink: 0 }}>✉️</span>
                        <span style={{ wordBreak: "break-word" }}>{row.email || <em>No email</em>}</span>
                      </div>
                    </td>

                    <td>
                      <span className="w27-badge w27-badge-info" style={{ marginBottom: "5px" }}>
                        {row.guest_type}
                      </span>
                      <div style={{ fontSize: "0.79rem", marginTop: "3px", whiteSpace: "nowrap" }}>
                        🧑 Adults (12+): <strong>{row.adult_count}</strong>
                      </div>
                      {(row.paid_kids_count || 0) > 0 && (
                        <div style={{ fontSize: "0.79rem", color: "#b45309", whiteSpace: "nowrap" }}>
                          🧒 Kids (4–11 @ {formatINR(row.kids_unit_price ?? 799)}): <strong>{row.paid_kids_count}</strong>
                        </div>
                      )}
                      {((row.free_kids_count ?? (row.paid_kids_count ? 0 : row.kids_count)) > 0 || row.kids_count === 0) && (
                        <div style={{ fontSize: "0.79rem", color: "#15803d", whiteSpace: "nowrap" }}>
                          👶 Below 4 Free: <strong>{row.free_kids_count ?? (row.paid_kids_count ? 0 : row.kids_count)}</strong>
                        </div>
                      )}
                      <div style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "2px", whiteSpace: "nowrap" }}>
                        Total Headcount: <strong>{row.total_headcount}</strong>
                      </div>
                    </td>

                    <td>
                      <div style={{ fontWeight: 700, fontSize: "0.8rem", color: "#881337" }}>
                        {row.pricing_tier}
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "#475569" }}>
                        Base: {formatINR(row.base_amount)}
                      </div>
                      {Number(row.discount_amount) > 0 && (
                        <div style={{ fontSize: "0.78rem", color: "#059669", fontWeight: 700 }}>
                          Disc ({Number(row.discount_percent)}%): −{formatINR(row.discount_amount)}
                        </div>
                      )}
                      {(Number(row.gst_percent) > 0 || Number(row.gst_amount) > 0) && (
                        <div style={{ fontSize: "0.78rem", color: "#b45309", fontWeight: 700 }}>
                          GST ({Number(row.gst_percent)}%): +{formatINR(row.gst_amount)}
                        </div>
                      )}
                      <div style={{ fontSize: "0.95rem", fontWeight: 900, color: "#0f172a", marginTop: "3px" }}>
                        Total: {formatINR(row.total_amount)}
                      </div>
                    </td>

                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: "5px", alignItems: "flex-start" }}>
                        <span
                          className={`w27-badge ${
                            row.is_free_pass || row.payment_status === "PAID"
                              ? "w27-badge-free"
                              : "w27-badge-gold"
                          }`}
                        >
                          {row.is_free_pass ? "🎁 FREE PASS (₹0)" : `${row.payment_method} • ${row.payment_status}`}
                        </span>
                        <span
                          className={`w27-badge ${
                            row.entry_status === "ATTENDED"
                              ? "w27-badge-free"
                              : row.entry_status === "PARTIAL"
                              ? "w27-badge-gold"
                              : row.entry_status === "CANCELLED"
                              ? "w27-badge-crimson"
                              : "w27-badge-info"
                          }`}
                        >
                          {row.entry_status} ({row.total_entered || 0}/{row.total_headcount})
                        </span>
                        <div style={{ fontSize: "0.72rem", color: row.total_remaining > 0 ? "#b45309" : "#15803d", fontWeight: 700 }}>
                          {row.total_remaining > 0 ? `Rem: ${row.total_remaining}` : "All Entered"}
                        </div>
                        {row.payment_screenshot && (
                          <button
                            type="button"
                            className="w27-btn w27-btn-secondary w27-btn-sm"
                            style={{ padding: "3px 8px", fontSize: "0.72rem" }}
                            onClick={() => {
                              setSelectedBooking(row);
                              setEmailOverride(row.email || "");
                            }}
                          >
                            🖼️ UPI Proof
                          </button>
                        )}
                      </div>
                    </td>

                    <td>
                      {row.email_sent ? (
                        <span className="w27-badge w27-badge-free">✅ Email Sent</span>
                      ) : (
                        <span className="w27-badge w27-badge-gold">⏳ Not Sent</span>
                      )}
                      {row.email_error && (
                        <div style={{ fontSize: "0.72rem", color: "#e11d48", maxWidth: "160px", marginTop: "3px" }}>
                          {row.email_error}
                        </div>
                      )}
                    </td>

                    <td>
                      <div className="w27-action-stack">
                        <button
                          type="button"
                          className="w27-btn w27-btn-secondary w27-btn-sm"
                          onClick={() => handleCopyRow(row)}
                          title="Copy Booking ID & Guest Details"
                        >
                          <FiCopy /> {copiedId === row.booking_id ? "Copied" : "Copy"}
                        </button>

                        <button
                          type="button"
                          className="w27-btn w27-btn-secondary w27-btn-sm"
                          onClick={() => {
                            setSelectedBooking(row);
                            setEmailOverride(row.email || "");
                          }}
                          title="View QR & Invoice Details"
                        >
                          <FiEye /> QR
                        </button>

                        <button
                          type="button"
                          className="w27-btn w27-btn-gold w27-btn-sm"
                          disabled={pdfDownloadingId === row.booking_id}
                          onClick={() => handleDownloadTicketPdf(row)}
                          title="Download Booking Ticket PDF with Rules"
                        >
                          <FiFileText /> {pdfDownloadingId === row.booking_id ? "..." : "PDF"}
                        </button>

                        <button
                          type="button"
                          className="w27-btn w27-btn-primary w27-btn-sm"
                          disabled={sendingId === row.booking_id || !row.email}
                          onClick={() => handleSendQrEmail(row)}
                          title={row.email ? `Send QR to ${row.email}` : "Add email inside QR modal"}
                        >
                          <FiMail /> {sendingId === row.booking_id ? "..." : "Send QR"}
                        </button>

                        {row.total_remaining > 0 && row.entry_status !== "ATTENDED" && (
                          <button
                            type="button"
                            className="w27-btn w27-btn-success w27-btn-sm"
                            onClick={() => {
                              setCheckInTarget(row);
                              setBatchAdults(row.adults_remaining ?? row.adult_count);
                              setBatchKids(row.kids_remaining ?? row.kids_count);
                              setBatchNote("");
                            }}
                          >
                            <FiCheckCircle /> Check-In
                          </button>
                        )}

                        {row.payment_status !== "PAID" && (
                          <button
                            type="button"
                            className="w27-btn w27-btn-gold w27-btn-sm"
                            onClick={() => handleStatusChange(row.booking_id, { paymentStatus: "PAID" })}
                          >
                            Mark Paid
                          </button>
                        )}

                        <button
                          type="button"
                          className="w27-btn w27-btn-danger-outline w27-btn-sm"
                          onClick={() => setDeleteTarget(row)}
                          title="Delete booking"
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

        {/* Pagination Bar (10 / 20 / 50 rows per page) */}
        <div className="w27-pagination-bar">
          <div className="w27-page-size-wrap">
            <span>
              Showing{" "}
              <strong>{totalItems === 0 ? 0 : startIdx + 1}</strong>–
              <strong>{Math.min(startIdx + pageSize, totalItems)}</strong> of{" "}
              <strong>{totalItems}</strong> records
            </span>
            <span>• Rows per page:</span>
            <div className="w27-page-size-pills">
              {[10, 20, 50].map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`w27-page-size-btn ${pageSize === size ? "active" : ""}`}
                  onClick={() => {
                    setPageSize(size);
                    setCurrentPage(1);
                  }}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="w27-page-nav">
            <button
              type="button"
              className="w27-page-btn"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              ← Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
              .map((p, idx, arr) => (
                <React.Fragment key={p}>
                  {idx > 0 && arr[idx - 1] !== p - 1 && <span style={{ padding: "0 4px" }}>…</span>}
                  <button
                    type="button"
                    className={`w27-page-btn ${safePage === p ? "active" : ""}`}
                    onClick={() => setCurrentPage(p)}
                  >
                    {p}
                  </button>
                </React.Fragment>
              ))}
            <button
              type="button"
              className="w27-page-btn"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              Next →
            </button>
          </div>
        </div>
      </div>

      {/* QR Pass & Email Modal */}
      {selectedBooking && (
        <div className="w27-modal-backdrop" onClick={() => setSelectedBooking(null)}>
          <div className="w27-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="w27-modal-head">
              <h3>🎟️ Pass Details &amp; QR Code</h3>
              <button type="button" className="w27-close-btn" onClick={() => setSelectedBooking(null)}>
                ×
              </button>
            </div>

            <div style={{ textAlign: "center" }}>
              <div className="w27-booking-id-box">{selectedBooking.booking_id}</div>
              {selectedBooking.qr_code && (
                <img
                  src={selectedBooking.qr_code}
                  alt={`QR ${selectedBooking.booking_id}`}
                  className="w27-qr-preview"
                />
              )}
              <div style={{ fontSize: "0.75rem", color: "#64748b", wordBreak: "break-all", marginBottom: "14px" }}>
                Scan URL: {selectedBooking.qr_payload}
              </div>
            </div>

            <div
              style={{
                background: "#f8fafc",
                borderRadius: "12px",
                padding: "14px",
                fontSize: "0.86rem",
                lineHeight: 1.7,
                marginBottom: "16px",
              }}
            >
              <div><strong>Guest:</strong> {selectedBooking.name} ({selectedBooking.phone})</div>
              <div>
                <strong>Category:</strong> {selectedBooking.guest_type} — {selectedBooking.adult_count} Adults (12+),{" "}
                {selectedBooking.paid_kids_count || 0} Kids 4–11 ({formatINR(selectedBooking.kids_unit_price ?? 799)}),{" "}
                {selectedBooking.free_kids_count ?? (selectedBooking.paid_kids_count ? 0 : selectedBooking.kids_count)} Below 4 Free
              </div>
              <div><strong>Pricing Tier:</strong> {selectedBooking.pricing_tier}</div>
              <div><strong>Base Amount:</strong> {formatINR(selectedBooking.base_amount)}</div>
              <div><strong>Discount:</strong> {Number(selectedBooking.discount_percent)}% ({formatINR(selectedBooking.discount_amount)})</div>
              <div><strong>GST:</strong> {Number(selectedBooking.gst_percent)}% (+{formatINR(selectedBooking.gst_amount)})</div>
              <div><strong>Grand Total:</strong> <strong style={{ color: "#881337" }}>{formatINR(selectedBooking.total_amount)}</strong> ({selectedBooking.payment_method} • {selectedBooking.payment_status})</div>
              <div>
                <strong>Gate Entry Progress:</strong> {selectedBooking.total_entered || 0} / {selectedBooking.total_headcount} Entered ({selectedBooking.total_remaining ?? selectedBooking.total_headcount} Remaining)
              </div>
              {selectedBooking.notes && <div><strong>Notes:</strong> {selectedBooking.notes}</div>}
              {selectedBooking.payment_screenshot && (
                <div style={{ marginTop: "10px", paddingTop: "10px", borderTop: "1px dashed #cbd5e1" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                    <strong>UPI Payment Screenshot:</strong>
                    <a
                      href={`${API_ORIGIN}${selectedBooking.payment_screenshot}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: "0.78rem", fontWeight: 700, color: "#4f46e5" }}
                    >
                      Open Full Image ↗
                    </a>
                  </div>
                  <img
                    src={`${API_ORIGIN}${selectedBooking.payment_screenshot}`}
                    alt="UPI Payment Receipt"
                    style={{ maxWidth: "100%", maxHeight: "220px", borderRadius: "10px", border: "1px solid #cbd5e1", objectFit: "contain", display: "block" }}
                  />
                </div>
              )}
              {selectedBooking.entry_logs_parsed?.length > 0 && (
                <div style={{ marginTop: "8px", paddingTop: "8px", borderTop: "1px dashed #cbd5e1" }}>
                  <strong>Entry Waves:</strong>
                  {selectedBooking.entry_logs_parsed.map((w, i) => (
                    <div key={i} style={{ fontSize: "0.78rem", color: "#334155" }}>
                      • Wave #{w.batch}: +{w.adults}A, +{w.kids}K — {w.verifiedAt ? new Date(w.verifiedAt).toLocaleString("en-IN") : ""} ({w.verifiedBy})
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="w27-field">
              <label>Send / Resend QR Pass to Email</label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="email"
                  className="w27-input"
                  placeholder="guest@example.com"
                  value={emailOverride}
                  onChange={(e) => setEmailOverride(e.target.value)}
                />
                <button
                  type="button"
                  className="w27-btn w27-btn-primary"
                  disabled={sendingId === selectedBooking.booking_id}
                  onClick={() => handleSendQrEmail(selectedBooking, emailOverride)}
                >
                  <FiMail /> {sendingId === selectedBooking.booking_id ? "Sending..." : "Send"}
                </button>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "10px", flexWrap: "wrap" }}>
              <button
                type="button"
                className="w27-btn w27-btn-gold"
                disabled={pdfDownloadingId === selectedBooking.booking_id}
                onClick={() => handleDownloadTicketPdf(selectedBooking)}
              >
                <FiFileText /> {pdfDownloadingId === selectedBooking.booking_id ? "Generating PDF..." : "Download Ticket PDF"}
              </button>
              <button
                type="button"
                className="w27-btn w27-btn-secondary"
                onClick={() => downloadQR(selectedBooking)}
              >
                <FiDownload /> Download QR PNG
              </button>
              <button
                type="button"
                className="w27-btn w27-btn-secondary"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Split / Batch Check-In Modal */}
      {checkInTarget && (
        <div className="w27-modal-backdrop" onClick={() => setCheckInTarget(null)}>
          <div className="w27-modal-box" style={{ maxWidth: "460px" }} onClick={(e) => e.stopPropagation()}>
            <div className="w27-modal-head">
              <h3>🚪 Split Gate Check-In ({checkInTarget.booking_id})</h3>
              <button type="button" className="w27-close-btn" onClick={() => setCheckInTarget(null)}>
                ×
              </button>
            </div>
            <p style={{ fontSize: "0.86rem", color: "#334155", marginBottom: "12px" }}>
              <strong>{checkInTarget.name}</strong> • Booked: {checkInTarget.adult_count}A / {checkInTarget.kids_count}K • Remaining:{" "}
              <strong>{checkInTarget.adults_remaining}A, {checkInTarget.kids_remaining}K</strong>
            </p>
            <form onSubmit={handleBatchCheckInSubmit}>
              <div className="w27-form-row">
                <div className="w27-field">
                  <label>Adults Entering (Max {checkInTarget.adults_remaining})</label>
                  <input
                    type="number"
                    min="0"
                    max={checkInTarget.adults_remaining}
                    className="w27-input"
                    value={batchAdults}
                    onChange={(e) =>
                      setBatchAdults(
                        Math.min(checkInTarget.adults_remaining, Math.max(0, parseInt(e.target.value, 10) || 0))
                      )
                    }
                  />
                </div>
                <div className="w27-field">
                  <label>Kids Entering (Max {checkInTarget.kids_remaining})</label>
                  <input
                    type="number"
                    min="0"
                    max={checkInTarget.kids_remaining}
                    className="w27-input"
                    value={batchKids}
                    onChange={(e) =>
                      setBatchKids(
                        Math.min(checkInTarget.kids_remaining, Math.max(0, parseInt(e.target.value, 10) || 0))
                      )
                    }
                  />
                </div>
              </div>
              <div className="w27-field">
                <label>Wave Note (Optional)</label>
                <input
                  type="text"
                  className="w27-input"
                  placeholder="e.g. First 5 arrived, second 3 later"
                  value={batchNote}
                  onChange={(e) => setBatchNote(e.target.value)}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", marginTop: "14px" }}>
                {checkInTarget.encrypted_token && (
                  <a
                    href={`/readyamamaey?a=${encodeURIComponent(checkInTarget.encrypted_token)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w27-btn w27-btn-secondary w27-btn-sm"
                  >
                    Open Encrypted Gate Pass ↗
                  </a>
                )}
                <div style={{ display: "flex", gap: "8px", marginLeft: "auto" }}>
                  <button type="button" className="w27-btn w27-btn-secondary" onClick={() => setCheckInTarget(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="w27-btn w27-btn-success">
                    Confirm ({batchAdults + batchKids})
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="w27-modal-backdrop" onClick={() => setDeleteTarget(null)}>
          <div className="w27-modal-box" style={{ maxWidth: "420px" }} onClick={(e) => e.stopPropagation()}>
            <div className="w27-modal-head">
              <h3>Confirm Delete Booking</h3>
              <button type="button" className="w27-close-btn" onClick={() => setDeleteTarget(null)}>
                ×
              </button>
            </div>
            <p style={{ color: "#334155", fontSize: "0.92rem", lineHeight: 1.55 }}>
              Are you sure you want to permanently delete booking{" "}
              <strong>{deleteTarget.booking_id}</strong> ({deleteTarget.name} • {formatINR(deleteTarget.total_amount)})?
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "18px" }}>
              <button type="button" className="w27-btn w27-btn-secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button type="button" className="w27-btn w27-btn-primary" onClick={confirmDelete}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
