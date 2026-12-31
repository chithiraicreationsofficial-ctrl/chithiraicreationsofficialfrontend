import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FiArrowRight,
  FiCheckCircle,
  FiCreditCard,
  FiDollarSign,
  FiGift,
  FiPercent,
  FiPlus,
  FiRefreshCw,
  FiTag,
  FiUsers,
} from "react-icons/fi";
import { welcome2027API } from "../../services/apiService";
import "./DiwaliDashboard.css";

const formatINR = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export default function Welcome2027Dashboard() {
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    paidBookings: 0,
    paidHeadcount: 0,
    paidAdults: 0,
    paidKids: 0,
    paidKids4To11: 0,
    paidBelow4Kids: 0,
    paidGuestsEntered: 0,
    paidGuestsRemaining: 0,
    paidAttendedCount: 0,
    paidPartialCount: 0,
    freePassBookings: 0,
    freePassHeadcount: 0,
    freePassAdults: 0,
    freePassKids: 0,
    freePassEntered: 0,
    freePassRemaining: 0,
    totalAdults: 0,
    totalKids: 0,
    totalHeadcount: 0,
    totalBaseAmount: 0,
    totalDiscount: 0,
    totalGst: 0,
    totalRevenue: 0,
    attendedCount: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const res = await welcome2027API.getRegistrations({ summaryOnly: "1" });
      if (res.data?.success) {
        setRegistrations(res.data.data.registrations || []);
        if (res.data.data.stats) {
          setStats(res.data.data.stats);
        }
      }
    } catch (err) {
      console.error("Failed to load Welcome 2027 analytics:", err);
      toast.error("Failed to load live Welcome 2027 analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const analytics = useMemo(() => {
    const paidRows = registrations.filter((r) => !r.is_free_pass);
    const total = paidRows.length;

    const standardCount = paidRows.filter((r) =>
      String(r.pricing_tier).startsWith("Individual")
    ).length;
    const group10Count = paidRows.filter((r) =>
      String(r.pricing_tier).startsWith("Group 10+")
    ).length;
    const group20Count = paidRows.filter((r) =>
      String(r.pricing_tier).startsWith("Group 20+")
    ).length;
    const kidsOnlyCount = paidRows.filter((r) =>
      String(r.pricing_tier).startsWith("Kids")
    ).length;
    const customCount = paidRows.filter((r) =>
      String(r.pricing_tier).startsWith("Custom")
    ).length;
    const freePassBookingsCount = registrations.filter((r) => r.is_free_pass).length;

    const pct = (n) => (total > 0 ? Math.round((n / total) * 100) : 0);

    // Payment method breakdown
    const methodMap = new Map();
    registrations.forEach((r) => {
      const m = r.is_free_pass ? "Free Pass" : r.payment_method || "Cash";
      const cur = methodMap.get(m) || { method: m, count: 0, amount: 0 };
      cur.count += 1;
      cur.amount += Number(r.total_amount || 0);
      methodMap.set(m, cur);
    });
    const methodBreakdown = Array.from(methodMap.values()).sort((a, b) => b.count - a.count);

    // Guest category counts (paid tickets)
    const adultOnly = paidRows.filter((r) => r.guest_type === "Adult").length;
    const adultKids = paidRows.filter((r) => r.guest_type === "Adult & Kids").length;
    const kidsOnly = paidRows.filter((r) => r.guest_type === "Kids").length;

    const paidEntryPct =
      (stats.paidHeadcount || 0) > 0
        ? Math.round(((stats.paidGuestsEntered || 0) / stats.paidHeadcount) * 100)
        : 0;
    const freePassEntryPct =
      (stats.freePassHeadcount || 0) > 0
        ? Math.round(((stats.freePassEntered || 0) / stats.freePassHeadcount) * 100)
        : 0;

    return {
      total,
      standardCount,
      group10Count,
      group20Count,
      kidsOnlyCount,
      customCount,
      freePassBookingsCount,
      pct,
      methodBreakdown,
      adultOnly,
      adultKids,
      kidsOnly,
      paidEntryPct,
      freePassEntryPct,
      recentBookings: registrations.slice(0, 6),
    };
  }, [registrations, stats.paidHeadcount, stats.paidGuestsEntered, stats.freePassHeadcount, stats.freePassEntered]);

  return (
    <div className="diwali-dashboard-wrapper">
      {/* Top Hero Header */}
      <div className="dash-hero-header">
        <div className="hero-text-block">
          <div className="festive-pill-tag">🎉 READY ah maame – Welcome 2027</div>
          <h2 className="dash-main-title">Ticketing Analytics &amp; Overview</h2>
          <p className="dash-sub-desc">
            Live manual counter telemetry • Group tiers, GST, discounts &amp; QR pass metrics
          </p>
        </div>

        <div className="hero-actions-block">
          <button
            className="btn-dash-refresh"
            onClick={fetchAnalytics}
            disabled={loading}
            title="Refresh Live Data"
          >
            <FiRefreshCw className={loading ? "spin-icon" : ""} /> Refresh Data
          </button>
          <button
            className="btn-dash-refresh"
            onClick={() => navigate("/admin/welcome2027-entry")}
          >
            <FiPlus /> Manual Entry
          </button>
          <button
            className="btn-dash-registrations"
            onClick={() => navigate("/admin/welcome2027-registrations")}
          >
            Manage Registrations <FiArrowRight />
          </button>
        </div>
      </div>

      {/* 4 Key Metric Cards */}
      <div className="dash-metrics-grid w27-dash-metrics-4">
        <div className="metric-box revenue-box" style={{ padding: "16px 14px", gap: "12px" }}>
          <div className="metric-icon-circle revenue-circle" style={{ width: "42px", height: "42px", fontSize: "1.2rem" }}>
            <FiDollarSign />
          </div>
          <div className="metric-text-wrap" style={{ minWidth: 0 }}>
            <span className="metric-label">Net Collection</span>
            <span className="metric-value" style={{ fontSize: "1.35rem" }}>
              {formatINR(stats.totalRevenue)}
            </span>
            <span className="metric-note">
              GST: {formatINR(stats.totalGst)} • Disc: {formatINR(stats.totalDiscount)}
            </span>
          </div>
        </div>

        <div className="metric-box total-box" style={{ padding: "16px 14px", gap: "12px" }}>
          <div className="metric-icon-circle total-circle" style={{ width: "42px", height: "42px", fontSize: "1.2rem" }}>
            <FiUsers />
          </div>
          <div className="metric-text-wrap" style={{ minWidth: 0 }}>
            <span className="metric-label">Total Tickets</span>
            <span className="metric-value" style={{ fontSize: "1.35rem" }}>
              {stats.paidHeadcount || 0}
            </span>
            <span className="metric-note">
              {stats.paidBookings || 0} Bookings • {stats.paidAdults || 0} Adults
              <br />
              {stats.paidKids4To11 || 0} Paid Kids • {stats.paidBelow4Kids || 0} Free Kids
            </span>
          </div>
        </div>

        <div className="metric-box verified-box" style={{ padding: "16px 14px", gap: "12px" }}>
          <div className="metric-icon-circle verified-circle" style={{ width: "42px", height: "42px", fontSize: "1.2rem" }}>
            <FiGift />
          </div>
          <div className="metric-text-wrap" style={{ minWidth: 0 }}>
            <span className="metric-label">Free Passes</span>
            <span className="metric-value" style={{ fontSize: "1.35rem" }}>
              {stats.freePassHeadcount || 0}
            </span>
            <span className="metric-note">
              {stats.freePassBookings || 0} Free Passes • Entered: {stats.freePassEntered || 0} / {stats.freePassHeadcount || 0}
            </span>
          </div>
        </div>

        <div className="metric-box completed-box" style={{ padding: "16px 14px", gap: "12px" }}>
          <div className="metric-icon-circle completed-circle" style={{ width: "42px", height: "42px", fontSize: "1.2rem" }}>
            <FiCheckCircle />
          </div>
          <div className="metric-text-wrap" style={{ minWidth: 0 }}>
            <span className="metric-label">Guests Entered</span>
            <span className="metric-value" style={{ fontSize: "1.35rem" }}>
              {stats.paidGuestsEntered || 0} / {stats.paidHeadcount || 0}
            </span>
            <span className="metric-note">
              Excl. Free Pass • Partial: {stats.paidPartialCount || 0} • Full: {stats.paidAttendedCount || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid (2 Columns) */}
      <div className="dash-charts-grid">
        {/* Chart 1: Pricing Tiers Breakdown */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h4>🎟️ Pricing Tiers &amp; Group Distribution</h4>
            <span className="chart-badge">Total Tickets: {stats.paidHeadcount || 0}</span>
          </div>
          <div className="chart-card-body">
            <div className="category-bars-container">
              <div className="cat-bar-item">
                <div className="cat-bar-labels">
                  <span className="cat-name">
                    <FiTag className="text-purple" /> Individual (1–9 Adults • ₹1,999)
                  </span>
                  <span className="cat-numbers">
                    <strong>{analytics.standardCount}</strong> ({analytics.pct(analytics.standardCount)}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill fill-purple"
                    style={{ width: `${analytics.pct(analytics.standardCount)}%` }}
                  />
                </div>
              </div>

              <div className="cat-bar-item mt-3">
                <div className="cat-bar-labels">
                  <span className="cat-name">
                    <FiUsers className="text-blue" /> Group 10+ (₹1,800 / ticket)
                  </span>
                  <span className="cat-numbers">
                    <strong>{analytics.group10Count}</strong> ({analytics.pct(analytics.group10Count)}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill fill-blue"
                    style={{ width: `${analytics.pct(analytics.group10Count)}%` }}
                  />
                </div>
              </div>

              <div className="cat-bar-item mt-3">
                <div className="cat-bar-labels">
                  <span className="cat-name">
                    <FiUsers style={{ color: "#059669" }} /> Group 20+ (₹1,700 / ticket)
                  </span>
                  <span className="cat-numbers">
                    <strong>{analytics.group20Count}</strong> ({analytics.pct(analytics.group20Count)}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${analytics.pct(analytics.group20Count)}%`,
                      background: "linear-gradient(90deg, #10b981, #059669)",
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="category-meta-box mt-4">
              <div className="meta-stat-pill">
                <span className="meta-bullet purple-bullet" />
                <span>
                  Adult Only: {analytics.adultOnly} • Adult &amp; Kids: {analytics.adultKids} • Kids Only: {analytics.kidsOnly}
                </span>
              </div>
              <div className="meta-stat-pill">
                <span className="meta-bullet blue-bullet" />
                <span>
                  Below 4: Free ({stats.paidBelow4Kids || 0}) • Age 4–11: ₹799 ({stats.paidKids4To11 || 0}) • Free Passes: {analytics.freePassBookingsCount}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Chart 2: Free Pass & Gate Entry Separation */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h4>🎁 Free Pass &amp; Guest Entry Statistics</h4>
            <span className="chart-badge">Separate Counts</span>
          </div>
          <div className="chart-card-body">
            <div className="verification-meter-box">
              <div className="meter-visual-bar">
                <div
                  className="meter-segment verified-segment"
                  style={{ width: `${analytics.paidEntryPct}%` }}
                  title={`Paid Guests Entered: ${stats.paidGuestsEntered || 0} / ${stats.paidHeadcount || 0}`}
                />
                <div
                  className="meter-segment pending-segment"
                  style={{ width: `${Math.max(0, 100 - analytics.paidEntryPct)}%` }}
                  title={`Paid Remaining: ${stats.paidGuestsRemaining || 0}`}
                />
              </div>
              <div className="meter-legend-row mt-3">
                <div className="legend-item">
                  <span className="legend-indicator verified-ind" />
                  <div>
                    <span className="legend-title">Paid Guests Entered</span>
                    <strong className="legend-val">
                      {stats.paidGuestsEntered || 0} / {stats.paidHeadcount || 0}
                    </strong>
                  </div>
                </div>
                <div className="legend-item">
                  <span className="legend-indicator pending-ind" style={{ background: "#059669" }} />
                  <div>
                    <span className="legend-title">Free Pass Count ({stats.freePassBookings || 0} Passes)</span>
                    <strong className="legend-val">
                      {stats.freePassEntered || 0} / {stats.freePassHeadcount || 0} Entered
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="token-series-info-card mt-3">
              <span className="series-prefix-label">Free Pass Policy Telemetry</span>
              <code className="series-code">
                Free Pass: {stats.freePassAdults || 0} Adults • {stats.freePassKids || 0} Kids (₹0)
              </code>
              <p className="series-note mb-0">
                Free pass guests are counted separately and excluded from regular Paid Tickets &amp; Guest Entry totals.
              </p>
            </div>
          </div>
        </div>

        {/* Chart 3: Payment Methods Breakdown */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h4>
              <FiCreditCard className="text-danger" /> Payment Mode Breakdown
            </h4>
            <span className="chart-badge">{analytics.methodBreakdown.length} Active Modes</span>
          </div>
          <div className="chart-card-body">
            {analytics.methodBreakdown.length > 0 ? (
              <div className="districts-list-chart">
                {analytics.methodBreakdown.map((m) => {
                  const maxCount = Math.max(
                    ...analytics.methodBreakdown.map((x) => x.count),
                    1
                  );
                  const barWidth = Math.round((m.count / maxCount) * 100);
                  return (
                    <div key={m.method} className="district-bar-row">
                      <span className="district-label">{m.method}</span>
                      <div className="district-bar-track">
                        <div
                          className="district-bar-fill"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                      <span className="district-count" style={{ minWidth: "95px", textAlign: "right" }}>
                        {m.count} ({formatINR(m.amount)})
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-4 text-muted">
                No payment records logged yet.
              </div>
            )}
          </div>
        </div>

        {/* Chart 4: Billing Breakdown (Base, Discount & GST) */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h4>
              <FiPercent /> GST &amp; Discount Telemetry
            </h4>
            <span className="chart-badge">Tax &amp; Savings Summary</span>
          </div>
          <div className="chart-card-body">
            <div className="sweets-tags-cloud">
              <div className="sweet-chip" style={{ flex: "1 1 180px" }}>
                <span className="sweet-chip-name">Gross Ticket Value</span>
                <span className="sweet-chip-count">{formatINR(stats.totalBaseAmount)}</span>
                <span className="sweet-chip-cat">Before Discount &amp; GST</span>
              </div>
              <div className="sweet-chip" style={{ flex: "1 1 180px", background: "#ecfdf5", borderColor: "#a7f3d0" }}>
                <span className="sweet-chip-name" style={{ color: "#065f46" }}>Total Discounts Given</span>
                <span className="sweet-chip-count" style={{ color: "#059669" }}>
                  − {formatINR(stats.totalDiscount)}
                </span>
                <span className="sweet-chip-cat">% &amp; Flat Savings</span>
              </div>
              <div className="sweet-chip" style={{ flex: "1 1 180px", background: "#fffbeb", borderColor: "#fde68a" }}>
                <span className="sweet-chip-name" style={{ color: "#92400e" }}>Total GST Collected</span>
                <span className="sweet-chip-count" style={{ color: "#b45309" }}>
                  + {formatINR(stats.totalGst)}
                </span>
                <span className="sweet-chip-cat">Tax Component</span>
              </div>
              <div className="sweet-chip" style={{ flex: "1 1 180px", background: "#fff1f2", borderColor: "#fecdd3" }}>
                <span className="sweet-chip-name" style={{ color: "#881337" }}>Net Billed Total</span>
                <span className="sweet-chip-count" style={{ color: "#be123c" }}>
                  {formatINR(stats.totalRevenue)}
                </span>
                <span className="sweet-chip-cat">
                  {stats.paidHeadcount || 0} Paid Tickets (+{stats.freePassHeadcount || 0} Free)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Gate Batch Entry Feed */}
      <div className="chart-card mt-4">
        <div className="chart-card-header">
          <h4>🚪 Live Gate Entry Details (Split &amp; Batch Check-Ins)</h4>
          <span className="chart-badge">
            Guest Entry: {stats.paidGuestsEntered || 0} / {stats.paidHeadcount || 0} • Free Pass: {stats.freePassEntered || 0} / {stats.freePassHeadcount || 0}
          </span>
        </div>
        <div className="chart-card-body" style={{ padding: 0 }}>
          {stats.recentEntryWaves && stats.recentEntryWaves.length > 0 ? (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "740px" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e5e7eb" }}>
                    <th style={{ padding: "11px 14px", textAlign: "left", fontSize: "0.74rem", color: "#64748b" }}>BOOKING ID</th>
                    <th style={{ padding: "11px 14px", textAlign: "left", fontSize: "0.74rem", color: "#64748b" }}>GUEST</th>
                    <th style={{ padding: "11px 14px", textAlign: "left", fontSize: "0.74rem", color: "#64748b" }}>ARRIVAL WAVE</th>
                    <th style={{ padding: "11px 14px", textAlign: "left", fontSize: "0.74rem", color: "#64748b" }}>CUMULATIVE PROGRESS</th>
                    <th style={{ padding: "11px 14px", textAlign: "left", fontSize: "0.74rem", color: "#64748b" }}>TIME &amp; STAFF</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentEntryWaves.map((w, i) => (
                    <tr key={`${w.booking_id}-${i}`} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "11px 14px", fontFamily: "monospace", fontWeight: 700, color: "#881337" }}>
                        {w.booking_id}
                      </td>
                      <td style={{ padding: "11px 14px" }}>
                        <strong>{w.name}</strong>
                        <div style={{ fontSize: "0.76rem", color: "#64748b" }}>{w.phone}</div>
                      </td>
                      <td style={{ padding: "11px 14px", fontSize: "0.84rem" }}>
                        <span className="chart-badge" style={{ background: "#ecfdf5", color: "#065f46" }}>
                          Wave #{w.batch}: +{w.adults} Adult, +{w.kids} Kid ({w.total}){w.is_free_pass ? " • Free Pass" : ""}
                        </span>
                        {w.note && <div style={{ fontSize: "0.75rem", color: "#475569", marginTop: "3px" }}>{w.note}</div>}
                      </td>
                      <td style={{ padding: "11px 14px", fontSize: "0.84rem" }}>
                        <strong>{w.total_entered} / {w.total_headcount}</strong> entered
                        <div style={{ fontSize: "0.75rem", color: w.total_remaining > 0 ? "#b45309" : "#15803d" }}>
                          {w.total_remaining > 0 ? `${w.total_remaining} remaining` : "Complete"}
                        </div>
                      </td>
                      <td style={{ padding: "11px 14px", fontSize: "0.78rem", color: "#475569" }}>
                        <div>{w.verifiedAt ? new Date(w.verifiedAt).toLocaleString("en-IN") : ""}</div>
                        <div>By: {w.verifiedBy || "Admin"}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "26px", color: "#64748b" }}>
              No gate check-in waves recorded yet. Scan a QR pass or check in a batch to see live wave logs here.
            </div>
          )}
        </div>
      </div>

      {/* Recent Bookings Quick Feed */}
      <div className="chart-card mt-4">
        <div className="chart-card-header">
          <h4>🕒 Latest Welcome 2027 Manual Bookings</h4>
          <button
            className="btn-dash-refresh"
            onClick={() => navigate("/admin/welcome2027-registrations")}
          >
            View All Records →
          </button>
        </div>
        <div className="chart-card-body" style={{ padding: 0 }}>
          {analytics.recentBookings.length > 0 ? (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "780px" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e5e7eb" }}>
                    <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.75rem", color: "#64748b" }}>BOOKING ID</th>
                    <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.75rem", color: "#64748b" }}>GUEST</th>
                    <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.75rem", color: "#64748b" }}>BOOKED / ENTERED / REM</th>
                    <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.75rem", color: "#64748b" }}>TIER &amp; TOTAL</th>
                    <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.75rem", color: "#64748b" }}>STATUS &amp; GATE LINK</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.recentBookings.map((b) => (
                    <tr key={b.booking_id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px", fontFamily: "monospace", fontWeight: 700, color: "#881337" }}>
                        {b.booking_id}
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <strong>{b.name}</strong>
                        <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                          {b.phone} • {b.email || "No email"}
                        </div>
                      </td>
                      <td style={{ padding: "12px 16px", fontSize: "0.84rem" }}>
                        <div>
                          Booked: <strong>{b.adult_count}A / {b.kids_count}K</strong> ({b.total_headcount})
                        </div>
                        <div style={{ color: "#15803d", fontSize: "0.78rem" }}>
                          Entered: <strong>{b.total_entered || 0}</strong> ({b.adults_entered || 0}A / {b.kids_entered || 0}K)
                        </div>
                        <div style={{ color: b.total_remaining > 0 ? "#b45309" : "#15803d", fontSize: "0.78rem" }}>
                          Remaining: <strong>{b.total_remaining ?? b.total_headcount}</strong>
                        </div>
                      </td>
                      <td style={{ padding: "12px 16px", fontSize: "0.85rem" }}>
                        <div>{b.pricing_tier}</div>
                        <strong>{formatINR(b.total_amount)}</strong>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "flex-start" }}>
                          <span
                            className="chart-badge"
                            style={{
                              background:
                                b.entry_status === "ATTENDED"
                                  ? "#dcfce7"
                                  : b.entry_status === "PARTIAL"
                                  ? "#fef3c7"
                                  : "#dbeafe",
                              color:
                                b.entry_status === "ATTENDED"
                                  ? "#166534"
                                  : b.entry_status === "PARTIAL"
                                  ? "#92400e"
                                  : "#1e40af",
                            }}
                          >
                            {b.entry_status} • {b.payment_status}
                          </span>
                          {b.encrypted_token && (
                            <a
                              href={`/readyamamaey?a=${encodeURIComponent(b.encrypted_token)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ fontSize: "0.76rem", fontWeight: 700, color: "#4f46e5" }}
                            >
                              Open Encrypted Gate Pass ↗
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "32px", color: "#64748b" }}>
              No Welcome 2027 bookings recorded yet. Click <strong>Manual Entry</strong> to add your first guest!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
