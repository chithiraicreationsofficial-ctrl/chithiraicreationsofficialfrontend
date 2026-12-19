import React, { useState, useEffect, useCallback, useMemo } from "react";
import { inquiryAPI, getAdminInfo } from "../../services/apiService";
import { toast } from "react-toastify";
import { copyTextToClipboard, downloadExcelFile } from "../../utils/exportExcel";
import "./InquiryList.css";
import {
  FiSearch,
  FiFilter,
  FiRefreshCw,
  FiCheckCircle,
  FiClock,
  FiPhone,
  FiPhoneCall,
  FiPhoneIncoming,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiCalendar,
  FiX,
  FiDownload,
  FiCopy,
  FiMessageSquare,
  FiUserCheck,
  FiArrowUpRight,
  FiAlertCircle,
  FiChevronLeft,
  FiChevronRight,
  FiChevronsLeft,
  FiChevronsRight,
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa6";

const InquiryList = () => {
  const [inquiries, setInquiries] = useState([]);
  const [stats, setStats] = useState({
    totalInquiries: 0,
    totalCallsCame: 0,
    totalInquiry: 0,
    totalProcess: 0,
    totalRegistered: 0,
    totalCompleted: 0,
    todayInquiries: 0,
  });
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [datePreset, setDatePreset] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Pagination state (10, 20, 50, ALL)
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    phone: "",
    name: "",
    status: "INQUIRY",
    source: "Direct Call",
    notes: "",
  });

  const [editFormData, setEditFormData] = useState({
    id: null,
    phone: "",
    name: "",
    status: "INQUIRY",
    source: "Direct Call",
    call_count: 1,
    notes: "",
  });

  const admin = getAdminInfo();

  // Helper to calculate date presets in local timezone (avoids UTC off-by-one between 00:00-05:30 IST)
  const applyDatePreset = (preset) => {
    setDatePreset(preset);
    const today = new Date();
    const formatDate = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

    if (preset === "all") {
      setStartDate("");
      setEndDate("");
    } else if (preset === "today") {
      const todayStr = formatDate(today);
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === "yesterday") {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yStr = formatDate(yesterday);
      setStartDate(yStr);
      setEndDate(yStr);
    } else if (preset === "this_week") {
      const firstDay = new Date(today);
      const day = today.getDay();
      const diff = today.getDate() - day + (day === 0 ? -6 : 1); // Monday
      firstDay.setDate(diff);
      setStartDate(formatDate(firstDay));
      setEndDate(formatDate(today));
    } else if (preset === "this_month") {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      setStartDate(formatDate(firstDay));
      setEndDate(formatDate(today));
    }
  };

  // Fetch inquiries from API (with automatic 1-time retry for Neon/Vercel cold starts)
  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (statusFilter !== "ALL") params.status = statusFilter;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    try {
      let res;
      try {
        res = await inquiryAPI.getAll(params);
      } catch (firstErr) {
        await new Promise((r) => setTimeout(r, 450));
        res = await inquiryAPI.getAll(params);
      }
      if (res.data && res.data.success) {
        setInquiries(res.data.data || []);
      } else {
        toast.error(res.data?.message || "Failed to load inquiries");
      }
    } catch (err) {
      console.error("Error fetching inquiries:", err);
      toast.error(err.response?.data?.message || "Network error fetching inquiries");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, startDate, endDate]);

  // Fetch statistics summary
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await inquiryAPI.getStats(params);
      if (res.data && res.data.success) {
        setStats(res.data.stats || {});
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
    } finally {
      setStatsLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    const delay = search.trim() ? 280 : 0;
    const timer = setTimeout(() => {
      fetchInquiries();
    }, delay);
    return () => clearTimeout(timer);
  }, [fetchInquiries, search]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, startDate, endDate]);

  // Manual status change handler
  const handleStatusChange = async (id, newStatus) => {
    // Optimistic UI update
    setInquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );

    try {
      const res = await inquiryAPI.updateStatus(id, newStatus);
      if (res.data && res.data.success) {
        toast.success(`Status changed to ${formatStatusLabel(newStatus)}`);
        fetchStats();
      } else {
        toast.error(res.data?.message || "Failed to update status");
        fetchInquiries();
      }
    } catch (err) {
      toast.error("Error updating status");
      fetchInquiries();
    }
  };

  // Log an additional call (+1 Call Count)
  const handleLogCall = async (inquiry) => {
    try {
      const res = await inquiryAPI.logCall(inquiry.id);
      if (res.data && res.data.success) {
        toast.success(res.data.message || "Call count updated!");
        fetchInquiries();
        fetchStats();
      } else {
        toast.error(res.data?.message || "Failed to log call");
      }
    } catch (err) {
      toast.error("Failed to log call");
    }
  };

  // Add Inquiry Submit
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.phone.trim()) {
      toast.warn("Please enter a phone number");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await inquiryAPI.create(formData);
      if (res.data && res.data.success) {
        toast.success(res.data.message || "Inquiry added successfully!");
        setShowAddModal(false);
        setFormData({
          phone: "",
          name: "",
          status: "INQUIRY",
          source: "Direct Call",
          notes: "",
        });
        fetchInquiries();
        fetchStats();
      } else {
        toast.error(res.data?.message || "Could not add inquiry");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Server error creating inquiry");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit Inquiry Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editFormData.phone.trim()) {
      toast.warn("Phone number is required");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await inquiryAPI.update(editFormData.id, editFormData);
      if (res.data && res.data.success) {
        toast.success("Inquiry updated successfully!");
        setShowEditModal(false);
        fetchInquiries();
        fetchStats();
      } else {
        toast.error(res.data?.message || "Failed to update inquiry");
      }
    } catch (err) {
      toast.error("Server error updating inquiry");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Edit Modal
  const openEditModal = (inq) => {
    setEditFormData({
      id: inq.id,
      phone: inq.phone || "",
      name: inq.name || "",
      status: inq.status || "INQUIRY",
      source: inq.source || "Direct Call",
      call_count: inq.call_count || 1,
      notes: inq.notes || "",
    });
    setShowEditModal(true);
  };

  // Delete Inquiry
  const handleDeleteConfirm = async () => {
    if (!selectedInquiry) return;
    setIsSubmitting(true);
    try {
      const res = await inquiryAPI.delete(selectedInquiry.id);
      if (res.data && res.data.success) {
        toast.success("Inquiry deleted successfully");
        setShowDeleteModal(false);
        setSelectedInquiry(null);
        fetchInquiries();
        fetchStats();
      } else {
        toast.error(res.data?.message || "Failed to delete inquiry");
      }
    } catch (err) {
      toast.error("Server error deleting inquiry");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Copy Phone Number or Inquiry Text
  const copyToClipboard = async (text, id) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(id);
      toast.info(`Copied: ${text}`);
      setTimeout(() => setCopiedId(null), 2000);
    } else {
      toast.error("Failed to copy to clipboard");
    }
  };

  // Copy all filtered inquiry contacts
  const handleCopyAllInquiries = async () => {
    if (!inquiries.length) {
      toast.warn("No inquiry records to copy");
      return;
    }
    const summaryText = inquiries
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name || "Unknown Caller"} | ${item.phone} | ${formatStatusLabel(item.status)} | Calls: ${item.call_count || 1}${item.notes ? ` | ${item.notes}` : ""}`
      )
      .join("\n");
    const ok = await copyTextToClipboard(summaryText);
    if (ok) {
      toast.success(`Copied ${inquiries.length} inquiry record(s) to clipboard!`);
    } else {
      toast.error("Failed to copy inquiry list");
    }
  };

  // Clear all filters
  const resetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setDatePreset("all");
    setStartDate("");
    setEndDate("");
  };

  // Helper labels
  const formatStatusLabel = (st) => {
    switch (st) {
      case "INQUIRY":
        return "Inquiry";
      case "PROCESS":
        return "In Process";
      case "REGISTERED":
        return "Registered User";
      case "COMPLETED":
        return "Completed";
      default:
        return st;
    }
  };

  // Shared export data builder for CSV and Excel
  const getExportTableData = () => {
    const headers = [
      "#",
      "Phone Number",
      "Caller Name",
      "Status",
      "Call Count",
      "Source",
      "Notes",
      "Welcome 2027 Booking",
      "Created Date",
      "Last Call Date",
    ];

    const rows = inquiries.map((item, idx) => [
      idx + 1,
      item.phone,
      item.name || "Unknown Caller",
      formatStatusLabel(item.status),
      item.call_count || 1,
      item.source || "Direct Call",
      item.notes || "",
      item.welcome2027Registration
        ? `${item.welcome2027Registration.booking_id} (${item.welcome2027Registration.total_headcount || 1} Guests)`
        : "Not Booked",
      new Date(item.created_at).toLocaleString("en-IN"),
      new Date(item.last_called_at || item.created_at).toLocaleString("en-IN"),
    ]);

    return { headers, rows };
  };

  // Export CSV
  const handleExportCSV = () => {
    if (!inquiries.length) {
      toast.warn("No inquiry data to export");
      return;
    }

    const { headers, rows } = getExportTableData();
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        headers.join(","),
        ...rows.map((row) =>
          row.map((val) => `"${String(val ?? "").replace(/"/g, '""')}"`).join(",")
        ),
      ].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `welcome2027_inquiries_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV file downloaded successfully");
  };

  // Export Excel (.xls)
  const handleExportExcel = () => {
    if (!inquiries.length) {
      toast.warn("No inquiry data to export");
      return;
    }

    const { headers, rows } = getExportTableData();
    downloadExcelFile({
      filename: `welcome2027_inquiries_${new Date().toISOString().split("T")[0]}.xls`,
      sheetName: "New Year Inquiries",
      headers,
      rows,
    });
    toast.success("Excel file downloaded successfully");
  };

  // Pagination calculations (Accessible: 10, 20, 50, ALL per page)
  const totalItems = inquiries.length;
  const effectivePageSize = pageSize === "ALL" ? (totalItems || 10) : Number(pageSize);
  const totalPages = pageSize === "ALL" ? 1 : Math.max(1, Math.ceil(totalItems / effectivePageSize));
  const validatedPage = Math.min(Math.max(currentPage, 1), totalPages);

  const startIndex = pageSize === "ALL" ? 0 : (validatedPage - 1) * effectivePageSize;
  const endIndex = pageSize === "ALL" ? totalItems : Math.min(startIndex + effectivePageSize, totalItems);
  const paginatedInquiries = pageSize === "ALL" ? inquiries : inquiries.slice(startIndex, endIndex);

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (validatedPage > 3) pages.push("...");
      const start = Math.max(2, validatedPage - 1);
      const end = Math.min(totalPages - 1, validatedPage + 1);
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      if (validatedPage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="inquiry-page-container">
      {/* Page Header */}
      <div className="inquiry-header-row">
        <div className="inquiry-title-wrap">
          <h2>
            <span className="title-icon">📞</span> Welcome 2027 Inquiry & Call Management
          </h2>
          <p className="inquiry-subtitle">
            Log incoming New Year 2027 booking calls, track leads from inquiry to confirmed pass, and manage follow-ups.
          </p>
        </div>

        <div className="header-action-buttons">
          <button
            className="action-btn-refresh"
            onClick={() => {
              fetchInquiries();
              fetchStats();
              toast.info("Refreshed list");
            }}
            disabled={loading}
            title="Refresh Data"
          >
            <FiRefreshCw className={loading ? "spin-icon" : ""} />
            <span>Refresh</span>
          </button>

          <button
            className="action-btn-copy"
            onClick={handleCopyAllInquiries}
            title="Copy filtered inquiries & numbers"
          >
            <FiCopy />
            <span>Copy List</span>
          </button>

          <button
            className="action-btn-export"
            onClick={handleExportCSV}
            title="Export filtered inquiries to CSV"
          >
            <FiDownload />
            <span>Export CSV</span>
          </button>

          <button
            className="action-btn-excel"
            onClick={handleExportExcel}
            title="Download filtered inquiries as Excel (.xls)"
          >
            <FiDownload />
            <span>Download Excel</span>
          </button>

          <button
            className="action-btn-add-primary"
            onClick={() => setShowAddModal(true)}
          >
            <FiPlus size={18} />
            <span>Add Number / Inquiry</span>
          </button>
        </div>
      </div>

      {/* Summary Metrics Cards */}
      <div className="inquiry-stats-grid">
        {/* Card 1: Total Calls Came */}
        <div
          className={`stat-card stat-total ${statusFilter === "ALL" ? "card-active" : ""}`}
          onClick={() => setStatusFilter("ALL")}
        >
          <div className="stat-card-header">
            <span className="stat-icon-wrap icon-blue">
              <FiPhoneIncoming size={22} />
            </span>
            <span className="stat-badge-sub">
              {stats.totalCallsCame} Total Calls
            </span>
          </div>
          <div className="stat-card-body">
            <h3>{stats.totalInquiries || 0}</h3>
            <p>Total Inquiries (Calls Came)</p>
          </div>
          <div className="stat-card-footer">
            <span>⚡ Today: {stats.todayInquiries || 0} new calls</span>
          </div>
        </div>

        {/* Card 2: Status Inquiry */}
        <div
          className={`stat-card stat-inquiry ${statusFilter === "INQUIRY" ? "card-active" : ""}`}
          onClick={() => setStatusFilter("INQUIRY")}
        >
          <div className="stat-card-header">
            <span className="stat-icon-wrap icon-amber">
              <FiPhoneCall size={22} />
            </span>
            <span className="stat-status-pill pill-inquiry">New Leads</span>
          </div>
          <div className="stat-card-body">
            <h3>{stats.totalInquiry || 0}</h3>
            <p>New Inquiries</p>
          </div>
          <div className="stat-card-footer">
            <span>Pending follow-up / Callback</span>
          </div>
        </div>

        {/* Card 3: In Process */}
        <div
          className={`stat-card stat-process ${statusFilter === "PROCESS" ? "card-active" : ""}`}
          onClick={() => setStatusFilter("PROCESS")}
        >
          <div className="stat-card-header">
            <span className="stat-icon-wrap icon-purple">
              <FiClock size={22} />
            </span>
            <span className="stat-status-pill pill-process">Ongoing</span>
          </div>
          <div className="stat-card-body">
            <h3>{stats.totalProcess || 0}</h3>
            <p>In Process</p>
          </div>
          <div className="stat-card-footer">
            <span>Conversations in progress</span>
          </div>
        </div>

        {/* Card 4: Registered User */}
        <div
          className={`stat-card stat-registered ${statusFilter === "REGISTERED" ? "card-active" : ""}`}
          onClick={() => setStatusFilter("REGISTERED")}
        >
          <div className="stat-card-header">
            <span className="stat-icon-wrap icon-teal">
              <FiUserCheck size={22} />
            </span>
            <span className="stat-status-pill pill-registered">Converted</span>
          </div>
          <div className="stat-card-body">
            <h3>{stats.totalRegistered || 0}</h3>
            <p>Registered User</p>
          </div>
          <div className="stat-card-footer">
            <span>Booked for Welcome 2027</span>
          </div>
        </div>

        {/* Card 5: Completed */}
        <div
          className={`stat-card stat-completed ${statusFilter === "COMPLETED" ? "card-active" : ""}`}
          onClick={() => setStatusFilter("COMPLETED")}
        >
          <div className="stat-card-header">
            <span className="stat-icon-wrap icon-green">
              <FiCheckCircle size={22} />
            </span>
            <span className="stat-status-pill pill-completed">Done</span>
          </div>
          <div className="stat-card-body">
            <h3>{stats.totalCompleted || 0}</h3>
            <p>Completed Process</p>
          </div>
          <div className="stat-card-footer">
            <span>Fully closed & verified</span>
          </div>
        </div>
      </div>

      {/* Filter and Control Section */}
      <div className="inquiry-filter-card">
        {/* Row 1: Search & Status Filters */}
        <div className="filter-primary-row">
          <div className="search-box-wrap">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by phone number, caller name, or notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="inquiry-search-input"
            />
            {search && (
              <button
                className="clear-search-btn"
                onClick={() => setSearch("")}
                title="Clear search"
              >
                <FiX size={16} />
              </button>
            )}
          </div>

          <div className="status-pills-selector">
            {[
              { key: "ALL", label: "All Status" },
              { key: "INQUIRY", label: "Inquiry" },
              { key: "PROCESS", label: "In Process" },
              { key: "REGISTERED", label: "Registered User" },
              { key: "COMPLETED", label: "Completed" },
            ].map((pill) => (
              <button
                key={pill.key}
                className={`status-filter-pill ${statusFilter === pill.key ? "active" : ""}`}
                onClick={() => setStatusFilter(pill.key)}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Date Filters & Preset Buttons */}
        <div className="filter-secondary-row">
          <div className="date-presets-wrap">
            <span className="date-label">
              <FiCalendar /> Filter Date:
            </span>
            <div className="date-btn-group">
              {[
                { key: "all", label: "All Time" },
                { key: "today", label: "Today" },
                { key: "yesterday", label: "Yesterday" },
                { key: "this_week", label: "This Week" },
                { key: "this_month", label: "This Month" },
              ].map((btn) => (
                <button
                  key={btn.key}
                  className={`date-preset-btn ${datePreset === btn.key ? "active" : ""}`}
                  onClick={() => applyDatePreset(btn.key)}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <div className="custom-date-inputs">
            <div className="date-input-group">
              <label>From:</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setDatePreset("custom");
                  setStartDate(e.target.value);
                }}
              />
            </div>

            <div className="date-input-group">
              <label>To:</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setDatePreset("custom");
                  setEndDate(e.target.value);
                }}
              />
            </div>

            {(search || statusFilter !== "ALL" || startDate || endDate) && (
              <button className="reset-filter-btn" onClick={resetFilters}>
                <FiX /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="inquiry-table-card">
        <div className="table-header-meta">
          <span className="meta-results-count">
            Showing <strong>{inquiries.length}</strong> record
            {inquiries.length === 1 ? "" : "s"}
          </span>
          {loading && <span className="loading-tag">Updating...</span>}
        </div>

        <div className="table-responsive-wrapper">
          <table className="inquiry-data-table">
            <thead>
              <tr>
                <th style={{ width: "50px" }}>#</th>
                <th style={{ minWidth: "170px" }}>Phone Number</th>
                <th style={{ minWidth: "150px" }}>Caller Name</th>
                <th style={{ minWidth: "180px" }}>Status (Manual Change)</th>
                <th style={{ minWidth: "130px" }}>Calls Received</th>
                <th style={{ minWidth: "220px" }}>Booking & Notes</th>
                <th style={{ minWidth: "150px" }}>Date & Time</th>
                <th style={{ minWidth: "120px", textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && inquiries.length === 0 ? (
                <tr>
                  <td colSpan="8" className="empty-table-cell">
                    <div className="table-loader">
                      <FiRefreshCw className="spin-icon" size={26} />
                      <p>Loading inquiries...</p>
                    </div>
                  </td>
                </tr>
              ) : inquiries.length === 0 ? (
                <tr>
                  <td colSpan="8" className="empty-table-cell">
                    <div className="empty-state-wrap">
                      <FiAlertCircle size={40} className="empty-icon" />
                      <h4>No inquiries found</h4>
                      <p>
                        No calls or phone inquiries match the current search or date filters.
                      </p>
                      <button
                        className="btn-create-first"
                        onClick={() => setShowAddModal(true)}
                      >
                        + Add First Number
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedInquiries.map((inq, index) => {
                  const isRegistered =
                    inq.isRegisteredUser || !!inq.welcome2027Registration;

                  return (
                    <tr key={inq.id} className="inquiry-table-row">
                      {/* Index */}
                      <td className="col-index">{startIndex + index + 1}</td>

                      {/* Phone Number with Action Links */}
                      <td className="col-phone">
                        <div className="phone-number-block">
                          <span className="phone-text">{inq.phone}</span>
                          <div className="phone-action-shortcuts">
                            {/* Copy button */}
                            <button
                              className="shortcut-icon-btn copy-btn"
                              onClick={() => copyToClipboard(inq.phone, inq.id)}
                              title="Copy number"
                            >
                              <FiCopy size={13} />
                              {copiedId === inq.id && (
                                <span className="copied-tooltip">Copied!</span>
                              )}
                            </button>

                            {/* Direct Call Link */}
                            <a
                              href={`tel:${inq.phone}`}
                              className="shortcut-icon-btn call-btn"
                              title="Call this number"
                            >
                              <FiPhone size={13} />
                            </a>

                            {/* WhatsApp Link */}
                            <a
                              href={`https://wa.me/91${inq.phone.replace(/[^0-9]/g, "")}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="shortcut-icon-btn whatsapp-btn"
                              title="Chat on WhatsApp"
                            >
                              <FaWhatsapp size={14} />
                            </a>
                          </div>
                        </div>
                      </td>

                      {/* Caller Name */}
                      <td className="col-name">
                        <div className="caller-name-wrap">
                          <strong className="caller-name">
                            {inq.name ? inq.name : <span className="unknown-text">Unknown Caller</span>}
                          </strong>
                          <span className="source-tag">{inq.source || "Direct Call"}</span>
                        </div>
                      </td>

                      {/* Manual Status Change Selector */}
                      <td className="col-status">
                        <div className="status-selector-wrap">
                          <select
                            value={inq.status}
                            onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                            className={`status-dropdown-select status-${inq.status.toLowerCase()}`}
                          >
                            <option value="INQUIRY">📞 Inquiry</option>
                            <option value="PROCESS">⏳ In Process</option>
                            <option value="REGISTERED">🎟️ Registered User</option>
                            <option value="COMPLETED">✅ Completed</option>
                          </select>
                        </div>
                      </td>

                      {/* Calls Received Count & +1 Log Call */}
                      <td className="col-calls">
                        <div className="calls-count-box">
                          <span className="call-count-pill" title="Total calls from this number">
                            <FiPhoneIncoming size={12} />
                            <strong>{inq.call_count || 1}</strong>{" "}
                            {(inq.call_count || 1) === 1 ? "call" : "calls"}
                          </span>
                          <button
                            className="btn-log-call-quick"
                            onClick={() => handleLogCall(inq)}
                            title="Click to record that another call came from this number"
                          >
                            +1 Call
                          </button>
                        </div>
                      </td>

                      {/* Booking Link & Notes */}
                      <td className="col-notes">
                        <div className="notes-container">
                          {isRegistered && (
                            <div className="contest-linked-badge">
                              <span className="star-icon">🎟️</span>
                              <span>
                                {inq.welcome2027Registration ? (
                                  <>
                                    <strong>{inq.welcome2027Registration.booking_id}</strong> •{" "}
                                    {inq.welcome2027Registration.total_headcount || 1} Guest(s) •{" "}
                                    {inq.welcome2027Registration.payment_status || "PAID"}
                                  </>
                                ) : (
                                  "Booked for Welcome 2027"
                                )}
                              </span>
                            </div>
                          )}

                          {inq.notes ? (
                            <div className="notes-text" title={inq.notes}>
                              <FiMessageSquare size={12} className="note-icon" />
                              <span>{inq.notes}</span>
                            </div>
                          ) : (
                            <span className="no-notes-text">No notes added</span>
                          )}
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="col-date">
                        <div className="date-time-block">
                          <span className="date-main">
                            {new Date(inq.created_at).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                          <span className="time-sub">
                            {new Date(inq.created_at).toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="col-actions">
                        <div className="action-buttons-wrap">
                          <button
                            className="btn-action-copy"
                            onClick={() =>
                              copyToClipboard(
                                `${inq.name || "Unknown"} | ${inq.phone} | ${formatStatusLabel(inq.status)}${inq.notes ? ` | ${inq.notes}` : ""}`,
                                `row-${inq.id}`
                              )
                            }
                            title="Copy Full Inquiry Row"
                          >
                            <FiCopy size={14} />
                            <span>{copiedId === `row-${inq.id}` ? "Copied" : "Copy"}</span>
                          </button>

                          <button
                            className="btn-action-edit"
                            onClick={() => openEditModal(inq)}
                            title="Edit Inquiry Details"
                          >
                            <FiEdit2 size={15} />
                          </button>

                          <button
                            className="btn-action-delete"
                            onClick={() => {
                              setSelectedInquiry(inq);
                              setShowDeleteModal(true);
                            }}
                            title="Delete Record"
                          >
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Accessible Pagination Bar (10, 20, 50, ALL) */}
        {inquiries.length > 0 && (
          <div className="table-pagination-bar">
            <div className="pagination-info-left">
              <span className="pagination-count-text">
                Showing <strong>{startIndex + 1}</strong> – <strong>{endIndex}</strong> of <strong>{totalItems}</strong> inquiries
              </span>

              <div className="pagination-page-size-wrap">
                <span className="page-size-label">Rows per page:</span>
                <div className="page-size-pill-group">
                  {[10, 20, 50, "ALL"].map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`btn-page-size-pill ${pageSize === size ? "active" : ""}`}
                      onClick={() => {
                        setPageSize(size);
                        setCurrentPage(1);
                      }}
                    >
                      {size === "ALL" ? "All" : size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {pageSize !== "ALL" && totalPages > 1 && (
              <div className="pagination-controls-right">
                <button
                  type="button"
                  className="btn-pagination-nav"
                  onClick={() => setCurrentPage(1)}
                  disabled={validatedPage <= 1}
                  title="First Page"
                >
                  <FiChevronsLeft />
                </button>
                <button
                  type="button"
                  className="btn-pagination-nav"
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={validatedPage <= 1}
                  title="Previous Page"
                >
                  <FiChevronLeft /> Prev
                </button>

                <div className="pagination-number-buttons">
                  {getPageNumbers().map((pageNum, idx) =>
                    pageNum === "..." ? (
                      <span key={`dots-${idx}`} className="pagination-dots">
                        &hellip;
                      </span>
                    ) : (
                      <button
                        key={pageNum}
                        type="button"
                        className={`btn-pagination-page-no ${
                          validatedPage === pageNum ? "active" : ""
                        }`}
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  className="btn-pagination-nav"
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  disabled={validatedPage >= totalPages}
                  title="Next Page"
                >
                  Next <FiChevronRight />
                </button>
                <button
                  type="button"
                  className="btn-pagination-nav"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={validatedPage >= totalPages}
                  title="Last Page"
                >
                  <FiChevronsRight />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ================= MODAL: ADD NUMBER / INQUIRY ================= */}
      {showAddModal && (
        <div className="modal-backdrop-overlay">
          <div className="inquiry-modal-card">
            <div className="modal-header">
              <div className="modal-title-with-icon">
                <span className="modal-icon-badge">
                  <FiPhoneCall size={20} />
                </span>
                <div>
                  <h3>Add Phone Number / Inquiry</h3>
                  <p>Log a new caller or incoming inquiry</p>
                </div>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setShowAddModal(false)}
              >
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="inquiry-modal-form">
              <div className="form-row-group">
                <div className="form-field-item required">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    placeholder="e.g. 9876543210"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    required
                    autoFocus
                  />
                  <small className="field-hint">
                    Enter mobile number (if existing, call count increments)
                  </small>
                </div>

                <div className="form-field-item">
                  <label>Caller Name</label>
                  <input
                    type="text"
                    placeholder="Enter caller's name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-row-group">
                <div className="form-field-item">
                  <label>Initial Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                  >
                    <option value="INQUIRY">📞 Inquiry (Default)</option>
                    <option value="PROCESS">⏳ In Process</option>
                    <option value="REGISTERED">🎟️ Registered User</option>
                    <option value="COMPLETED">✅ Completed</option>
                  </select>
                </div>

                <div className="form-field-item">
                  <label>Source</label>
                  <select
                    value={formData.source}
                    onChange={(e) =>
                      setFormData({ ...formData, source: e.target.value })
                    }
                  >
                    <option value="Direct Call">Direct Phone Call</option>
                    <option value="WhatsApp">WhatsApp Message</option>
                    <option value="Instagram">Instagram DM / Reel</option>
                    <option value="Website">Website Form</option>
                    <option value="Referral">Friend / Referral</option>
                  </select>
                </div>
              </div>

              <div className="form-field-item">
                <label>Call Notes / Remarks</label>
                <textarea
                  rows="3"
                  placeholder="e.g. Asked about Welcome 2027 New Year party tickets, group or bulk booking..."
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                ></textarea>
              </div>

              <div className="modal-footer-actions">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setShowAddModal(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-modal-submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Adding Number..." : "Save Inquiry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT INQUIRY ================= */}
      {showEditModal && (
        <div className="modal-backdrop-overlay">
          <div className="inquiry-modal-card">
            <div className="modal-header">
              <div className="modal-title-with-icon">
                <span className="modal-icon-badge">
                  <FiEdit2 size={20} />
                </span>
                <div>
                  <h3>Edit Inquiry Details</h3>
                  <p>Update caller status, remarks, or number</p>
                </div>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setShowEditModal(false)}
              >
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="inquiry-modal-form">
              <div className="form-row-group">
                <div className="form-field-item required">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    value={editFormData.phone}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, phone: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-field-item">
                  <label>Caller Name</label>
                  <input
                    type="text"
                    value={editFormData.name}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, name: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-row-group">
                <div className="form-field-item">
                  <label>Status (Manual Change)</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, status: e.target.value })
                    }
                  >
                    <option value="INQUIRY">📞 Inquiry</option>
                    <option value="PROCESS">⏳ In Process</option>
                    <option value="REGISTERED">🎟️ Registered User</option>
                    <option value="COMPLETED">✅ Completed</option>
                  </select>
                </div>

                <div className="form-field-item">
                  <label>Calls Count</label>
                  <input
                    type="number"
                    min="1"
                    value={editFormData.call_count}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        call_count: parseInt(e.target.value) || 1,
                      })
                    }
                  />
                </div>
              </div>

              <div className="form-field-item">
                <label>Source</label>
                <select
                  value={editFormData.source}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, source: e.target.value })
                  }
                >
                  <option value="Direct Call">Direct Phone Call</option>
                  <option value="WhatsApp">WhatsApp Message</option>
                  <option value="Instagram">Instagram DM / Reel</option>
                  <option value="Website">Website Form</option>
                  <option value="Referral">Friend / Referral</option>
                </select>
              </div>

              <div className="form-field-item">
                <label>Notes & Follow-up History</label>
                <textarea
                  rows="4"
                  value={editFormData.notes}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, notes: e.target.value })
                  }
                ></textarea>
              </div>

              <div className="modal-footer-actions">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setShowEditModal(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-modal-submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Updating..." : "Update Inquiry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: DELETE CONFIRMATION ================= */}
      {showDeleteModal && selectedInquiry && (
        <div className="modal-backdrop-overlay">
          <div className="inquiry-modal-card modal-delete-card">
            <div className="delete-modal-content">
              <div className="delete-icon-wrap">
                <FiTrash2 size={32} />
              </div>
              <h3>Delete Inquiry Record?</h3>
              <p>
                Are you sure you want to delete inquiry for{" "}
                <strong>{selectedInquiry.phone}</strong> (
                {selectedInquiry.name || "Unknown Caller"})? This action cannot be undone.
              </p>

              <div className="delete-modal-actions">
                <button
                  className="btn-modal-cancel"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedInquiry(null);
                  }}
                  disabled={isSubmitting}
                >
                  Keep Record
                </button>
                <button
                  className="btn-delete-confirm"
                  onClick={handleDeleteConfirm}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Deleting..." : "Yes, Delete Record"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InquiryList;
