import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { adminAPI, welcome2027API } from "../../services/apiService";
import "./Manualverify.css";

export default function Manualverify() {
  const [passData, setPassData] = useState(null);
  const [isLegacyTicket, setIsLegacyTicket] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  // Check-In Mode ('all' = Confirm Entry default; 'custom' = Customize steppers)
  const [checkInMode, setCheckInMode] = useState("all");
  const [armedConfirmAll, setArmedConfirmAll] = useState(false);
  const [enterAdults, setEnterAdults] = useState(0);
  const [enterPaidKids, setEnterPaidKids] = useState(0);
  const [enterFreeKids, setEnterFreeKids] = useState(0);
  const [waveNote, setWaveNote] = useState("");
  const [submittingWave, setSubmittingWave] = useState(false);

  const loadPass = useCallback(async () => {
    const params = new URLSearchParams(window.location.search);
    const encryptedParam = params.get("a");
    const bookingParam = params.get("booking_id");
    const legacyParam = params.get("ticketId");

    const hasAdminToken = Boolean(
      localStorage.getItem("adminToken") || localStorage.getItem("eventAdminToken")
    );
    setIsAdmin(hasAdminToken);

    setLoading(true);
    setErrorMsg("");

    try {
      const consumePrefetch = async (expectedKey) => {
        const pf = window.__w27Prefetch;
        if (!pf || pf.key !== expectedKey || !pf.promise) return null;
        window.__w27Prefetch = null;
        const json = await pf.promise;
        return json?.success && json?.data?.booking ? json : null;
      };

      if (encryptedParam) {
        const prefetched = await consumePrefetch(encryptedParam);
        const res = prefetched
          ? { data: prefetched }
          : await welcome2027API.verifyEncryptedPass(encryptedParam);
        if (res.data?.success && res.data.data?.booking) {
          const b = res.data.data.booking;
          setPassData(b);
          setIsLegacyTicket(false);
          setCheckInMode("all");
          setEnterAdults(b.adults_remaining);
          setEnterPaidKids(b.paid_kids_remaining ?? b.paid_kids_count ?? 0);
          setEnterFreeKids(b.free_kids_remaining ?? b.free_kids_count ?? 0);
          return;
        }
      }

      if (bookingParam || (legacyParam && String(legacyParam).toLowerCase().startsWith("readyahmamae"))) {
        const idToLookup = bookingParam || legacyParam;
        const prefetched = await consumePrefetch(idToLookup);
        const res = prefetched
          ? { data: prefetched }
          : await welcome2027API.verifyBooking(idToLookup);
        if (res.data?.success && res.data.data?.booking) {
          const b = res.data.data.booking;
          setPassData(b);
          setIsLegacyTicket(false);
          setCheckInMode("all");
          setEnterAdults(b.adults_remaining);
          setEnterPaidKids(b.paid_kids_remaining ?? b.paid_kids_count ?? 0);
          setEnterFreeKids(b.free_kids_remaining ?? b.free_kids_count ?? 0);
          return;
        }
      }

      if (legacyParam) {
        const res = await adminAPI.getTicketDetails(legacyParam);
        if (res.data?.success && res.data.data?.ticket) {
          const t = res.data.data.ticket;
          setIsLegacyTicket(true);
          setPassData({
            booking_id: t.ticketId,
            name: t.name,
            email: t.email,
            phone: t.phone,
            adult_count: t.adultTicketCount || 0,
            kids_count: t.childrenTicketCount || 0,
            total_headcount: (t.adultTicketCount || 0) + (t.childrenTicketCount || 0),
            adults_entered: t.status === "attended" ? t.adultTicketCount || 0 : 0,
            kids_entered: t.status === "attended" ? t.childrenTicketCount || 0 : 0,
            total_entered: t.status === "attended" ? (t.adultTicketCount || 0) + (t.childrenTicketCount || 0) : 0,
            adults_remaining: t.status === "attended" ? 0 : t.adultTicketCount || 0,
            kids_remaining: t.status === "attended" ? 0 : t.childrenTicketCount || 0,
            total_remaining: t.status === "attended" ? 0 : (t.adultTicketCount || 0) + (t.childrenTicketCount || 0),
            entry_status: String(t.status || "booked").toUpperCase(),
            entry_logs_parsed: [],
            created_at: t.createdAt,
            verified_at: t.verifiedAt,
          });
          return;
        }
      }

      setErrorMsg("No valid encrypted QR token (?a=...) or Booking ID found.");
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Booking pass could not be verified.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPass();
  }, [loadPass]);

  useEffect(() => {
    if (!armedConfirmAll) return undefined;
    const timer = setTimeout(() => setArmedConfirmAll(false), 4000);
    return () => clearTimeout(timer);
  }, [armedConfirmAll]);

  const fireConfetti = () => {
    const colors = ["#f7d05b", "#c21d4b", "#10b981", "#ffffff", "#f59e0b"];
    for (let i = 0; i < 42; i++) {
      const piece = document.createElement("div");
      piece.style.position = "fixed";
      piece.style.top = "-10px";
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.width = "8px";
      piece.style.height = "8px";
      piece.style.borderRadius = "2px";
      piece.style.zIndex = "99999";
      piece.style.pointerEvents = "none";
      piece.style.backgroundColor = colors[i % colors.length];
      document.body.appendChild(piece);

      const anim = piece.animate(
        [
          { transform: "translateY(0) rotate(0deg)", opacity: 1 },
          { transform: `translateY(${window.innerHeight + 20}px) rotate(${Math.random() * 520}deg)`, opacity: 0 },
        ],
        { duration: 1200 + Math.random() * 1300, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" }
      );
      anim.onfinish = () => piece.remove();
    }
  };

  const submitCheckIn = async (modeToUse) => {
    if (!passData) return;

    if (isLegacyTicket) {
      try {
        setSubmittingWave(true);
        const res = await adminAPI.verifyTicket(passData.booking_id, "attended", "qr_scan");
        if (res.data?.success) {
          toast.success("Ticket confirmed!");
          fireConfetti();
          loadPass();
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to confirm legacy ticket");
      } finally {
        setSubmittingWave(false);
      }
      return;
    }

    const allPaidKidsRem =
      passData.paid_kids_remaining !== undefined
        ? Number(passData.paid_kids_remaining)
        : Math.max(0, Number(passData.paid_kids_count || 0) - Number(passData.paid_kids_entered || 0));
    const allFreeKidsRem =
      passData.free_kids_remaining !== undefined
        ? Number(passData.free_kids_remaining)
        : Math.max(0, Number(passData.free_kids_count || 0) - Number(passData.free_kids_entered || 0));

    const targetAdults = modeToUse === "all" ? Number(passData.adults_remaining || 0) : enterAdults;
    const targetPaidKids = modeToUse === "all" ? allPaidKidsRem : enterPaidKids;
    const targetFreeKids = modeToUse === "all" ? allFreeKidsRem : enterFreeKids;
    const targetNote =
      modeToUse === "all" ? "Confirm Entry full check-in" : waveNote.trim();

    if (targetAdults + targetPaidKids + targetFreeKids <= 0) {
      toast.error("Select at least 1 guest entering in this wave");
      return;
    }

    setSubmittingWave(true);
    try {
      const res = await welcome2027API.batchCheckIn(passData.booking_id, {
        enterAdults: targetAdults,
        enterPaidKids: targetPaidKids,
        enterFreeKids: targetFreeKids,
        note: targetNote,
      });
      if (res.data?.success && res.data.data?.booking) {
        const updated = res.data.data.booking;
        setPassData(updated);
        setEnterAdults(updated.adults_remaining);
        setEnterPaidKids(updated.paid_kids_remaining ?? 0);
        setEnterFreeKids(updated.free_kids_remaining ?? 0);
        setWaveNote("");
        setCheckInMode("all");
        setArmedConfirmAll(false);
        toast.success(res.data.message);
        fireConfetti();
      } else {
        toast.error(res.data?.message || "Batch check-in failed");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to check in batch");
    } finally {
      setSubmittingWave(false);
    }
  };

  const handleBatchCheckIn = async (e) => {
    e.preventDefault();
    await submitCheckIn(checkInMode);
  };

  const formatDate = (val) => {
    if (!val) return "Today";
    const normalized = typeof val === "string" && !val.includes("T") ? `${val.replace(" ", "T")}Z` : val;
    const d = new Date(normalized);
    if (Number.isNaN(d.getTime())) return String(val);
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="mv-wrapper" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2.2rem", marginBottom: "10px" }}>🔐</div>
          <h3 style={{ margin: 0, color: "#fde68a" }}>Decrypting &amp; Verifying Pass...</h3>
        </div>
      </div>
    );
  }

  if (!passData) {
    return (
      <div className="mv-wrapper" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="mv-gate-card" style={{ maxWidth: "460px", textAlign: "center" }}>
          <div style={{ fontSize: "2.4rem", marginBottom: "8px" }}>❌</div>
          <h3>Pass Verification Failed</h3>
          <p className="mv-gate-sub">{errorMsg || "This booking link is invalid or expired."}</p>
          <Link to="/" className="mv-checkin-btn" style={{ display: "inline-block", textDecoration: "none" }}>
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  const enteredPct =
    passData.total_headcount > 0
      ? Math.round((passData.total_entered / passData.total_headcount) * 100)
      : 0;

  const statusClass =
    passData.entry_status === "ATTENDED"
      ? "mv-status-attended"
      : passData.entry_status === "PARTIAL"
      ? "mv-status-partial"
      : passData.entry_status === "CANCELLED"
      ? "mv-status-cancelled"
      : "mv-status-booked";

  const adultCount = Number(passData.adult_count || 0);
  const kidsCount = Number(passData.kids_count || 0);
  const paidKidsCount = Number(passData.paid_kids_count || 0);
  const freeKidsCount =
    passData.free_kids_count !== undefined && passData.free_kids_count !== null
      ? Number(passData.free_kids_count)
      : paidKidsCount === 0 && kidsCount > 0
      ? kidsCount
      : 0;
  const kidsUnitPrice = Number(passData.kids_unit_price ?? 799);
  const isFreePassBooking = Boolean(passData.is_free_pass);
  const paidTicketsCount =
    passData.paid_ticket_count !== undefined
      ? Number(passData.paid_ticket_count)
      : isFreePassBooking
      ? 0
      : adultCount + paidKidsCount;
  const freeTicketsCount =
    passData.free_ticket_count !== undefined
      ? Number(passData.free_ticket_count)
      : isFreePassBooking
      ? Number(passData.total_headcount || adultCount + kidsCount)
      : freeKidsCount;

  const paidKidsEnteredCount = Number(passData.paid_kids_entered ?? 0);
  const freeKidsEnteredCount = Number(passData.free_kids_entered ?? 0);
  const paidKidsRemainingCount =
    passData.paid_kids_remaining !== undefined
      ? Number(passData.paid_kids_remaining)
      : Math.max(0, paidKidsCount - paidKidsEnteredCount);
  const freeKidsRemainingCount =
    passData.free_kids_remaining !== undefined
      ? Number(passData.free_kids_remaining)
      : Math.max(0, freeKidsCount - freeKidsEnteredCount);
  const paidEnteredCount =
    passData.paid_ticket_entered !== undefined
      ? Number(passData.paid_ticket_entered)
      : isFreePassBooking
      ? 0
      : Number(passData.adults_entered || 0) + paidKidsEnteredCount;
  const freeEnteredCount =
    passData.free_ticket_entered !== undefined
      ? Number(passData.free_ticket_entered)
      : isFreePassBooking
      ? Number(passData.total_entered || 0)
      : freeKidsEnteredCount;
  const paidRemainingCount = isFreePassBooking
    ? 0
    : Number(passData.adults_remaining || 0) + paidKidsRemainingCount;
  const freeRemainingCount = isFreePassBooking
    ? Number(passData.total_remaining || 0)
    : freeKidsRemainingCount;

  const statusLabel =
    passData.entry_status === "ATTENDED"
      ? "✅ ALL ENTERED"
      : passData.entry_status === "PARTIAL"
      ? `🟡 PARTIAL (${passData.total_entered}/${passData.total_headcount})`
      : "🎟️ BOOKED READY";

  return (
    <div className="mv-wrapper">
      <div className="mv-container">
        {/* Decrypted VIP Pass Card */}
        <div className="mv-pass-card">
          <div className="mv-pass-body">
            <div className="mv-guest-hero">
              <div className="mv-guest-left">
                <h2>{passData.name}</h2>
                <div className="mv-guest-sub">
                  📞 {passData.phone} • ✉️ {passData.email || "No email"}
                </div>
                <div className="mv-booked-on">
                  Booked On: {formatDate(passData.created_at)}
                </div>
              </div>
              <div className="mv-guest-right">
                <div className="mv-booking-chip-inline">{passData.booking_id}</div>
                <span className={`mv-status-pill ${statusClass}`}>{statusLabel}</span>
                {isFreePassBooking && (
                  <span
                    className="mv-encrypted-tag"
                    style={{ background: "#dcfce7", color: "#15803d", borderColor: "#86efac" }}
                  >
                    🎁 Influencer Pass / Free Pass
                  </span>
                )}
              </div>
            </div>

            {/* Total Tickets (2-Col: Paid Left / Free Right) + Entered / Remaining */}
            <div className="mv-count-grid">
              <div className="mv-count-box mv-total-split-box">
                <small>Total Tickets ({passData.total_headcount})</small>
                <div className="mv-split-cols">
                  <div
                    className="mv-split-col"
                    style={
                      isFreePassBooking
                        ? { background: "#f8fafc", borderColor: "#e2e8f0" }
                        : undefined
                    }
                  >
                    <small style={{ color: isFreePassBooking ? "#64748b" : "#15803d" }}>
                      Paid Tickets
                    </small>
                    <strong style={{ color: isFreePassBooking ? "#64748b" : "#15803d" }}>
                      {paidTicketsCount}
                    </strong>
                    <span>
                      {isFreePassBooking
                        ? "Not Applicable"
                        : `${adultCount} Adult • ${paidKidsCount} Kids`}
                    </span>
                  </div>
                  <div
                    className="mv-split-col free-col"
                    style={
                      isFreePassBooking
                        ? { background: "#ecfdf5", borderColor: "#86efac" }
                        : undefined
                    }
                  >
                    <small style={{ color: isFreePassBooking ? "#15803d" : "#dc2626" }}>
                      {isFreePassBooking ? "Influencer / Free Pass" : "Free Tickets"}
                    </small>
                    <strong style={{ color: isFreePassBooking ? "#15803d" : "#dc2626" }}>
                      {freeTicketsCount}
                    </strong>
                    <span>
                      {isFreePassBooking ? "Influencer Pass / Free Pass" : `${freeKidsCount} Free`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mv-count-box entered">
                <small>Entered Already</small>
                <strong style={{ color: "#15803d" }}>{passData.total_entered}</strong>
                <span>
                  Paid: {paidEnteredCount} • Free: {freeEnteredCount}
                </span>
              </div>
              <div className="mv-count-box remaining">
                <small>Remaining Balance</small>
                <strong style={{ color: "#b45309" }}>{passData.total_remaining}</strong>
                <span>
                  Paid: {paidRemainingCount} • Free: {freeRemainingCount}
                </span>
              </div>
            </div>

            <div className="mv-progress-track">
              <div className="mv-progress-fill" style={{ width: `${enteredPct}%` }} />
            </div>
          </div>
        </div>

        {/* Simple Gate Check-In Console (Confirm All OR Customize) */}
        {isAdmin && passData.total_remaining > 0 && (
          <form onSubmit={handleBatchCheckIn} className="mv-gate-card">
            <h3>🚪 Gate Check-In</h3>
            <p className="mv-gate-sub">
              Remaining:{" "}
              <strong>
                {isFreePassBooking
                  ? `${passData.total_remaining} Influencer / Free Pass (${passData.adults_remaining} Adults, ${passData.kids_remaining} Kids)`
                  : `${passData.adults_remaining} Adults, ${paidKidsRemainingCount} Paid Kids, ${freeKidsRemainingCount} Free Tickets`}
              </strong>
            </p>

            {/* Left: Customize | Right: Confirm Entry (2nd tap prevents accidental confirm) */}
            <div className="mv-mode-switch" style={{ marginBottom: checkInMode === "custom" ? "14px" : "0" }}>
              <button
                type="button"
                className={`mv-mode-btn custom ${checkInMode === "custom" ? "active" : ""}`}
                disabled={submittingWave}
                onClick={() => {
                  setArmedConfirmAll(false);
                  if (checkInMode === "custom") {
                    setCheckInMode("all");
                  } else {
                    setCheckInMode("custom");
                    setEnterAdults(passData.adults_remaining);
                    setEnterPaidKids(paidKidsRemainingCount);
                    setEnterFreeKids(freeKidsRemainingCount);
                  }
                }}
              >
                {checkInMode === "custom" ? "✕ Close Customize" : "✏️ Customize"}
              </button>
              <button
                type="button"
                className={`mv-mode-btn ${checkInMode === "all" ? "active" : ""}`}
                style={
                  armedConfirmAll
                    ? { background: "#d97706", borderColor: "#d97706", color: "#ffffff" }
                    : undefined
                }
                disabled={submittingWave}
                onClick={() => {
                  if (checkInMode === "custom") {
                    // Coming back from Customize only switches to Confirm mode — never submits accidentally
                    setCheckInMode("all");
                    setArmedConfirmAll(false);
                    return;
                  }
                  if (!armedConfirmAll) {
                    setArmedConfirmAll(true);
                    return;
                  }
                  setArmedConfirmAll(false);
                  submitCheckIn("all");
                }}
              >
                {submittingWave && checkInMode === "all"
                  ? "Verifying..."
                  : armedConfirmAll
                  ? `⚠️ Tap Again to Confirm (${passData.total_remaining})`
                  : `✅ Confirm Entry (${passData.total_remaining})`}
              </button>
            </div>

            {checkInMode === "custom" && (
              <>
                <div className="mv-wave-controls">
                  <div className="mv-stepper-card">
                    <label>
                      <span>Adults Entering</span>
                      <span>Max: {passData.adults_remaining}</span>
                    </label>
                    <div className="mv-step-row">
                      <button
                        type="button"
                        className="mv-step-btn"
                        onClick={() => setEnterAdults((v) => Math.max(0, v - 1))}
                        disabled={enterAdults <= 0}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="0"
                        max={passData.adults_remaining}
                        className="mv-step-val"
                        value={enterAdults}
                        onChange={(e) =>
                          setEnterAdults(
                            Math.min(passData.adults_remaining, Math.max(0, parseInt(e.target.value, 10) || 0))
                          )
                        }
                      />
                      <button
                        type="button"
                        className="mv-step-btn"
                        onClick={() => setEnterAdults((v) => Math.min(passData.adults_remaining, v + 1))}
                        disabled={enterAdults >= passData.adults_remaining}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {(paidKidsCount > 0 || paidKidsRemainingCount > 0) && (
                    <div className="mv-stepper-card">
                      <label>
                        <span>Paid Kids Entering</span>
                        <span>Max: {paidKidsRemainingCount}</span>
                      </label>
                      <div className="mv-step-row">
                        <button
                          type="button"
                          className="mv-step-btn"
                          onClick={() => setEnterPaidKids((v) => Math.max(0, v - 1))}
                          disabled={enterPaidKids <= 0}
                        >
                          −
                        </button>
                        <input
                          type="number"
                          min="0"
                          max={paidKidsRemainingCount}
                          className="mv-step-val"
                          value={enterPaidKids}
                          onChange={(e) =>
                            setEnterPaidKids(
                              Math.min(paidKidsRemainingCount, Math.max(0, parseInt(e.target.value, 10) || 0))
                            )
                          }
                        />
                        <button
                          type="button"
                          className="mv-step-btn"
                          onClick={() => setEnterPaidKids((v) => Math.min(paidKidsRemainingCount, v + 1))}
                          disabled={enterPaidKids >= paidKidsRemainingCount}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}

                  {(freeKidsCount > 0 || freeKidsRemainingCount > 0) && (
                    <div className="mv-stepper-card free-stepper">
                      <label>
                        <span style={{ color: "#dc2626" }}>Free Tickets Entering</span>
                        <span>Max: {freeKidsRemainingCount}</span>
                      </label>
                      <div className="mv-step-row">
                        <button
                          type="button"
                          className="mv-step-btn"
                          onClick={() => setEnterFreeKids((v) => Math.max(0, v - 1))}
                          disabled={enterFreeKids <= 0}
                        >
                          −
                        </button>
                        <input
                          type="number"
                          min="0"
                          max={freeKidsRemainingCount}
                          className="mv-step-val"
                          value={enterFreeKids}
                          onChange={(e) =>
                            setEnterFreeKids(
                              Math.min(freeKidsRemainingCount, Math.max(0, parseInt(e.target.value, 10) || 0))
                            )
                          }
                        />
                        <button
                          type="button"
                          className="mv-step-btn"
                          onClick={() => setEnterFreeKids((v) => Math.min(freeKidsRemainingCount, v + 1))}
                          disabled={enterFreeKids >= freeKidsRemainingCount}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <input
                  type="text"
                  placeholder="Optional wave note (e.g. First 5 arrived, Balance later)"
                  value={waveNote}
                  onChange={(e) => setWaveNote(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: "10px",
                    border: "1.5px solid #cbd5e1",
                    marginBottom: "12px",
                    boxSizing: "border-box",
                  }}
                />

                <button
                  type="submit"
                  className="mv-checkin-btn"
                  disabled={submittingWave || enterAdults + enterPaidKids + enterFreeKids <= 0}
                >
                  {submittingWave
                    ? "Verifying..."
                    : `✅ Verify (${enterAdults + enterPaidKids + enterFreeKids} Guest${
                        enterAdults + enterPaidKids + enterFreeKids === 1 ? "" : "s"
                      })`}
                </button>
              </>
            )}
          </form>
        )}

        {isAdmin && passData.total_remaining === 0 && (
          <div className="mv-gate-card" style={{ borderColor: "#10b981", background: "#f0fdf4" }}>
            <h3 style={{ color: "#166534" }}>🎉 All {passData.total_headcount} Booked Guests Entered!</h3>
            <p className="mv-gate-sub" style={{ marginBottom: 0, color: "#166534" }}>
              0 passes remaining on <strong>{passData.booking_id}</strong>. Entry closed for this pass.
            </p>
          </div>
        )}

        {!isAdmin && (
          <div className="mv-gate-card" style={{ textAlign: "center" }}>
            <p className="mv-gate-sub" style={{ marginBottom: "10px" }}>
              Show this QR pass to Chithirai Creations gate staff at Party Hall, Madurai.
            </p>
            <Link
              to="/admin/login"
              style={{ fontSize: "0.82rem", fontWeight: 800, color: "#881337", textDecoration: "underline" }}
            >
              Event Staff? Sign in for Gate Batch Check-In →
            </Link>
          </div>
        )}

        {/* Arrival Check-In Log Timeline */}
        {passData.entry_logs_parsed && passData.entry_logs_parsed.length > 0 && (
          <div className="mv-gate-card">
            <h3>🕒 Gate Entry Batch History</h3>
            <div className="mv-logs-list">
              {passData.entry_logs_parsed.map((w, idx) => (
                <div key={idx} className="mv-log-item">
                  <div>
                    <strong>Wave #{w.batch}:</strong> +{w.adults} Adult(s)
                    {w.paidKids !== undefined || w.freeKids !== undefined
                      ? `, +${w.paidKids || 0} Paid Kid(s), +${w.freeKids || 0} Free`
                      : `, +${w.kids} Kid(s)`}{" "}
                    ({w.total} entered)
                    {w.note ? ` — "${w.note}"` : ""}
                  </div>
                  <div style={{ fontSize: "0.76rem", color: "#475569" }}>
                    {formatDate(w.verifiedAt)} • {w.verifiedBy || "Admin"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
