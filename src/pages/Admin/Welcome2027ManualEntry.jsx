import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FiCheckCircle,
  FiDownload,
  FiImage,
  FiList,
  FiMail,
  FiPercent,
  FiPlus,
  FiRefreshCw,
  FiSend,
  FiTag,
  FiUpload,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { welcome2027API } from "../../services/apiService";
import { downloadWelcome2027TicketPdf } from "../../utils/welcome2027TicketPdf";
import "./Welcome2027.css";

const DEFAULT_KIDS_4_11_PRICE = 799;

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const formatINR = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

const getDefaultAdultTier = (adults) => {
  if (adults >= 20) return { rate: 1700, key: "group20", label: "Group 20+ (₹1,700 / ticket)" };
  if (adults >= 10) return { rate: 1800, key: "group10", label: "Group 10+ (₹1,800 / ticket)" };
  if (adults > 0) return { rate: 1999, key: "standard", label: "Individual (₹1,999 / ticket)" };
  return { rate: 0, key: "none", label: "" };
};

const syncDiscountState = (prev, newBase) => {
  if (newBase <= 0) {
    return { discountPercent: "0", discountAmount: "0" };
  }
  if (prev.discountMode === "amount") {
    const d = Math.min(newBase, Math.max(0, Number(prev.discountAmount) || 0));
    return {
      discountAmount: String(d),
      discountPercent: String(round2((d / newBase) * 100)),
    };
  }
  const p = Math.min(100, Math.max(0, Number(prev.discountPercent) || 0));
  return {
    discountPercent: prev.discountPercent,
    discountAmount: String(round2((newBase * p) / 100)),
  };
};

export default function Welcome2027ManualEntry() {
  const navigate = useNavigate();
  const location = useLocation();
  const isEventAdmin = location.pathname.startsWith("/eventadmin");
  const recordsRoute = isEventAdmin
    ? "/eventadmin/welcome2027-registrations"
    : "/admin/welcome2027-registrations";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    guestType: "Adult",
    adultCount: 1,
    paidKidsCount: 0,
    freeKidsCount: 0,
    useCustomRate: false,
    customUnitPrice: "",
    useCustomKidsRate: false,
    customKidsUnitPrice: "",
    isFreePass: false,
    discountMode: "percent",
    discountPercent: "0",
    discountAmount: "0",
    gstPercent: "18",
    paymentMethod: "Cash",
    paymentStatus: "PAID",
    notes: "",
    sendEmail: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [upiFile, setUpiFile] = useState(null);
  const [upiPreviewUrl, setUpiPreviewUrl] = useState("");

  const handleUpiFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (JPG, PNG, WEBP)");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Screenshot file must be under 10MB");
      return;
    }
    if (upiPreviewUrl) URL.revokeObjectURL(upiPreviewUrl);
    setUpiFile(file);
    setUpiPreviewUrl(URL.createObjectURL(file));
  };

  const clearUpiFile = () => {
    if (upiPreviewUrl) URL.revokeObjectURL(upiPreviewUrl);
    setUpiFile(null);
    setUpiPreviewUrl("");
  };

  // Authoritative Welcome 2027 Pricing Rules:
  // Kids (Below Age 4) = Free (₹0)
  // Kids (Age 4-11) = ₹799 (or customizable price)
  // Adults (Age 12+) = 1-9: ₹1,999 | 10-19: ₹1,800 | 20+: ₹1,700 (or customizable price)
  const tierInfo = useMemo(() => {
    const adults = Math.max(0, parseInt(form.adultCount, 10) || 0);
    const paidKids = Math.max(0, parseInt(form.paidKidsCount, 10) || 0);
    const freeKids = Math.max(0, parseInt(form.freeKidsCount, 10) || 0);
    const kids = paidKids + freeKids;

    const adultTier = getDefaultAdultTier(adults);
    const defaultRate = adultTier.rate;

    if (form.isFreePass) {
      return {
        adults,
        paidKids,
        freeKids,
        kids,
        totalHeadcount: adults + kids,
        defaultRate: 0,
        defaultKidsRate: 0,
        effectiveRate: 0,
        effectiveKidsRate: 0,
        adultTierKey: "free_pass",
        tierLabel: "Free Pass (₹0)",
        adultSubtotal: 0,
        kidsSubtotal: 0,
        baseAmount: 0,
        discPct: 0,
        discAmt: 0,
        taxableAmount: 0,
        gstPct: 0,
        gstAmount: 0,
        totalAmount: 0,
      };
    }

    const usingCustomAdult =
      form.useCustomRate && form.customUnitPrice !== "" && adults > 0;
    const effectiveRate = usingCustomAdult
      ? Math.max(0, round2(Number(form.customUnitPrice) || 0))
      : defaultRate;

    const usingCustomKids =
      form.useCustomKidsRate && form.customKidsUnitPrice !== "" && paidKids > 0;
    const effectiveKidsRate = usingCustomKids
      ? Math.max(0, round2(Number(form.customKidsUnitPrice) || 0))
      : DEFAULT_KIDS_4_11_PRICE;

    const adultSubtotal = round2(adults * effectiveRate);
    const kidsSubtotal = round2(paidKids * (paidKids > 0 ? effectiveKidsRate : 0));
    const baseAmount = round2(adultSubtotal + kidsSubtotal);

    let tierLabel = "Kids Only (Below 4 Free)";
    if (usingCustomAdult || usingCustomKids) {
      if (adults > 0 && paidKids > 0) {
        tierLabel = `Custom Rate (A: ${formatINR(effectiveRate)}, K: ${formatINR(effectiveKidsRate)})`;
      } else if (paidKids > 0) {
        tierLabel = `Custom Kids 4–11 (${formatINR(effectiveKidsRate)} / ticket)`;
      } else {
        tierLabel = `Custom Adult (${formatINR(effectiveRate)} / ticket)`;
      }
    } else if (adults > 0) {
      tierLabel = paidKids > 0 ? `${adultTier.label} + Kids 4–11 (₹799)` : adultTier.label;
    } else if (paidKids > 0) {
      tierLabel = "Kids 4–11 (₹799 / ticket)";
    }

    let discPct = Math.max(0, Number(form.discountPercent) || 0);
    let discAmt = Math.max(0, Number(form.discountAmount) || 0);

    if (baseAmount <= 0) {
      discPct = 0;
      discAmt = 0;
    } else if (form.discountMode === "amount") {
      discAmt = Math.min(baseAmount, round2(discAmt));
      discPct = round2((discAmt / baseAmount) * 100);
    } else {
      discPct = Math.min(100, round2(discPct));
      discAmt = round2((baseAmount * discPct) / 100);
    }

    const taxableAmount = round2(Math.max(0, baseAmount - discAmt));
    const gstPct = Math.max(0, Math.min(100, Number(form.gstPercent) || 0));
    const gstAmount = round2((taxableAmount * gstPct) / 100);
    const totalAmount = round2(taxableAmount + gstAmount);

    return {
      adults,
      paidKids,
      freeKids,
      kids,
      totalHeadcount: adults + kids,
      defaultRate,
      defaultKidsRate: DEFAULT_KIDS_4_11_PRICE,
      effectiveRate,
      effectiveKidsRate,
      adultTierKey: adultTier.key,
      tierLabel,
      adultSubtotal,
      kidsSubtotal,
      baseAmount,
      discPct,
      discAmt,
      taxableAmount,
      gstPct,
      gstAmount,
      totalAmount,
    };
  }, [form]);

  const computeBaseFromState = (nextAdults, nextPaidKids, stateLike) => {
    const adultRate =
      stateLike.useCustomRate && stateLike.customUnitPrice !== "" && nextAdults > 0
        ? Math.max(0, round2(Number(stateLike.customUnitPrice) || 0))
        : getDefaultAdultTier(nextAdults).rate;
    const kidsRate =
      stateLike.useCustomKidsRate && stateLike.customKidsUnitPrice !== "" && nextPaidKids > 0
        ? Math.max(0, round2(Number(stateLike.customKidsUnitPrice) || 0))
        : nextPaidKids > 0
        ? DEFAULT_KIDS_4_11_PRICE
        : 0;
    return round2(nextAdults * adultRate + nextPaidKids * kidsRate);
  };

  const handleGuestCategoryPick = (type) => {
    setForm((prev) => {
      let nextAdults = prev.adultCount;
      let nextPaidKids = prev.paidKidsCount;
      let nextFreeKids = prev.freeKidsCount;

      if (type === "Adult") {
        nextAdults = Math.max(1, prev.adultCount || 1);
        nextPaidKids = 0;
        nextFreeKids = 0;
      } else if (type === "Kids") {
        nextAdults = 0;
        if (prev.paidKidsCount + prev.freeKidsCount <= 0) {
          nextPaidKids = 1;
        }
      } else {
        nextAdults = Math.max(1, prev.adultCount || 1);
        if (prev.paidKidsCount + prev.freeKidsCount <= 0) {
          nextPaidKids = 1;
        }
      }

      const newBase = computeBaseFromState(nextAdults, nextPaidKids, prev);
      return {
        ...prev,
        guestType: type,
        adultCount: nextAdults,
        paidKidsCount: nextPaidKids,
        freeKidsCount: nextFreeKids,
        ...syncDiscountState(prev, newBase),
      };
    });
  };

  const updateCounts = (nextAdults, nextPaidKids, nextFreeKids) => {
    const a = Math.max(0, Math.min(500, parseInt(nextAdults, 10) || 0));
    const pk = Math.max(0, Math.min(500, parseInt(nextPaidKids, 10) || 0));
    const fk = Math.max(0, Math.min(500, parseInt(nextFreeKids, 10) || 0));
    const totalK = pk + fk;
    const derivedType = a > 0 && totalK > 0 ? "Adult & Kids" : totalK > 0 ? "Kids" : "Adult";

    setForm((prev) => {
      const newBase = computeBaseFromState(a, pk, prev);
      return {
        ...prev,
        adultCount: a,
        paidKidsCount: pk,
        freeKidsCount: fk,
        guestType: derivedType,
        ...syncDiscountState(prev, newBase),
      };
    });
  };

  const updateCustomPricing = (patch) => {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      const newBase = computeBaseFromState(next.adultCount, next.paidKidsCount, next);
      return {
        ...next,
        ...syncDiscountState(next, newBase),
      };
    });
  };

  const handleDiscountPercentChange = (rawVal) => {
    const cleaned = rawVal.replace(/[^0-9.]/g, "");
    const pct = Math.min(100, Math.max(0, Number(cleaned) || 0));
    const base = tierInfo.baseAmount;
    const amt = base > 0 ? round2((base * pct) / 100) : 0;
    setForm((prev) => ({
      ...prev,
      discountMode: "percent",
      discountPercent: cleaned,
      discountAmount: String(amt),
    }));
  };

  const handleDiscountAmountChange = (rawVal) => {
    const cleaned = rawVal.replace(/[^0-9.]/g, "");
    const base = tierInfo.baseAmount;
    const amt = Math.min(base, Math.max(0, Number(cleaned) || 0));
    const pct = base > 0 ? round2((amt / base) * 100) : 0;
    setForm((prev) => ({
      ...prev,
      discountMode: "amount",
      discountAmount: cleaned,
      discountPercent: String(pct),
    }));
  };

  const handleFreePassToggle = (checked) => {
    setForm((prev) => {
      if (checked) {
        return {
          ...prev,
          isFreePass: true,
          useCustomRate: false,
          customUnitPrice: "",
          useCustomKidsRate: false,
          customKidsUnitPrice: "",
          discountMode: "percent",
          discountPercent: "0",
          discountAmount: "0",
          gstPercent: "0",
          paymentMethod: "Complimentary",
          paymentStatus: "PAID",
        };
      }
      return {
        ...prev,
        isFreePass: false,
        gstPercent: "18",
        paymentMethod: prev.paymentMethod === "Complimentary" ? "Cash" : prev.paymentMethod,
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Please enter guest full name");
      return;
    }

    const cleanPhone = form.phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }

    if (form.sendEmail && (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))) {
      toast.error("Please enter a valid email address to receive Booking ID & QR");
      return;
    }

    if (tierInfo.totalHeadcount <= 0) {
      toast.error("Please select at least 1 Adult or Kid ticket");
      return;
    }

    if (form.paymentMethod === "UPI" && !upiFile) {
      toast.error("Please upload the UPI payment screenshot");
      return;
    }

    setSubmitting(true);
    try {
      const payloadObj = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: cleanPhone,
        guestType: form.guestType,
        adultCount: tierInfo.adults,
        paidKidsCount: tierInfo.paidKids,
        freeKidsCount: tierInfo.freeKids,
        kidsCount: tierInfo.kids,
        customUnitPrice: form.isFreePass ? 0 : form.useCustomRate ? Number(form.customUnitPrice || 0) : null,
        customKidsUnitPrice: form.isFreePass
          ? 0
          : form.useCustomKidsRate
          ? Number(form.customKidsUnitPrice || 0)
          : null,
        isFreePass: form.isFreePass,
        discountMode: form.discountMode,
        discountPercent: tierInfo.discPct,
        discountAmount: tierInfo.discAmt,
        gstPercent: tierInfo.gstPct,
        paymentMethod: form.paymentMethod,
        paymentStatus: form.paymentStatus,
        notes: form.notes.trim(),
        sendEmail: form.sendEmail,
      };

      let requestPayload = payloadObj;
      if (form.paymentMethod === "UPI" && upiFile) {
        const fd = new FormData();
        Object.entries(payloadObj).forEach(([k, v]) => {
          if (v !== null && v !== undefined) fd.append(k, String(v));
        });
        fd.append("paymentScreenshot", upiFile);
        requestPayload = fd;
      }

      const res = await welcome2027API.createRegistration(requestPayload);
      if (res.data?.success) {
        const booking = res.data.data?.booking;
        const emailPending = !!res.data.data?.emailPending;
        setCreatedBooking(booking);
        if (booking?.email_sent) {
          toast.success(`Created ${booking.booking_id} & emailed QR pass!`);
        } else if (emailPending) {
          toast.success(res.data.message || `Booking ${booking?.booking_id} created! Email sending in background.`);
        } else if (form.sendEmail) {
          toast(res.data.message || "Booking saved, check email delivery status", { icon: "⚠️" });
        } else {
          toast.success(`Booking ${booking?.booking_id} created!`);
        }

        // Reset guest contact fields & UPI proof for fast consecutive counter entry
        clearUpiFile();
        setForm((prev) => ({
          ...prev,
          name: "",
          email: "",
          phone: "",
          notes: "",
        }));
      } else {
        toast.error(res.data?.message || "Failed to create booking");
      }
    } catch (err) {
      if (err.code === "ECONNABORTED") {
        toast.error("Request timed out — please check Registration Records before retrying.");
      } else {
        toast.error(err.response?.data?.message || err.message || "Server error creating booking");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendEmail = async () => {
    if (!createdBooking?.booking_id) return;
    setResendingEmail(true);
    try {
      const res = await welcome2027API.sendQrEmail(createdBooking.booking_id);
      if (res.data?.success) {
        setCreatedBooking(res.data.data.booking);
        toast.success(res.data.message);
      } else {
        toast.error(res.data?.message || "Failed to send QR email");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send QR email");
    } finally {
      setResendingEmail(false);
    }
  };

  const downloadQR = (booking) => {
    if (!booking?.qr_code) return;
    const link = document.createElement("a");
    link.href = booking.qr_code;
    link.download = `${booking.booking_id}-qr.png`;
    link.click();
  };

  return (
    <div className="w27-page">
      {/* Top Header */}
      <div className="w27-header">
        <div className="w27-header-title">
          <h2>🎟️ Ready Ah Maame – Welcome 2027 Manual Entry</h2>
          <p>
            Admin-only registration counter • Instant Booking ID (<code>readyahmamae202701...</code>), QR &amp; Email Dispatch
          </p>
        </div>

        <div className="w27-header-actions">
          <button
            type="button"
            className="w27-btn w27-btn-secondary"
            onClick={() => navigate(recordsRoute)}
          >
            <FiList /> View Registration Records
          </button>
        </div>
      </div>

      {/* Live Pricing Tier Strip */}
      <div className="w27-pricing-strip">
        <div className={`w27-tier-chip free ${tierInfo.freeKids > 0 ? "active" : ""}`}>
          <small>Kids Pass (Below Age 4)</small>
          <strong>FREE (₹0 / Kid)</strong>
        </div>
        <div className={`w27-tier-chip ${tierInfo.paidKids > 0 ? "active" : ""}`}>
          <small>Kids Pass (Age 4 – 11)</small>
          <strong>₹799 / Kid</strong>
        </div>
        <div className={`w27-tier-chip ${tierInfo.adultTierKey === "standard" ? "active" : ""}`}>
          <small>Age 12+ (1 – 9 Tickets)</small>
          <strong>₹1,999 / Ticket</strong>
        </div>
        <div className={`w27-tier-chip ${tierInfo.adultTierKey === "group10" ? "active" : ""}`}>
          <small>Group of 10 – 19 People</small>
          <strong>₹1,800 / Ticket</strong>
        </div>
        <div className={`w27-tier-chip ${tierInfo.adultTierKey === "group20" ? "active" : ""}`}>
          <small>Group of 20+ People</small>
          <strong>₹1,700 / Ticket</strong>
        </div>
      </div>

      <div className="w27-entry-grid">
        {/* LEFT COLUMN: REGISTRATION & BILLING FORM */}
        <form onSubmit={handleSubmit} className="w27-card">
          <h3 className="w27-card-title">
            <FiUser /> 1. Attendee Details
          </h3>

          <div className="w27-form-row">
            <div className="w27-field">
              <label>
                <span>
                  Full Name <span className="w27-req">*</span>
                </span>
              </label>
              <input
                type="text"
                className="w27-input"
                placeholder="Enter guest or group lead name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="w27-field">
              <label>
                <span>
                  Phone Number <span className="w27-req">*</span>
                </span>
              </label>
              <input
                type="tel"
                className="w27-input"
                placeholder="10-digit WhatsApp / Mobile"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="w27-form-row">
            <div className="w27-field">
              <label>
                <span>
                  Email Address {form.sendEmail && <span className="w27-req">*</span>}
                </span>
              </label>
              <input
                type="email"
                className="w27-input"
                placeholder="guest@example.com (receives QR pass)"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required={form.sendEmail}
              />
            </div>

            <div className="w27-field">
              <label>Attendee Category (Adult / Kids)</label>
              <div className="w27-pill-group">
                {["Adult", "Kids", "Adult & Kids"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`w27-pill-btn ${form.guestType === cat ? "active" : ""}`}
                    onClick={() => handleGuestCategoryPick(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <h3 className="w27-card-title" style={{ marginTop: "18px" }}>
            <FiUsers /> 2. Tickets &amp; Age Breakdown
          </h3>

          <div className="w27-form-row three">
            <div className="w27-stepper-box">
              <div className="w27-stepper-top">
                <strong>Adults (Age 12+)</strong>
                <span className="w27-badge w27-badge-crimson">
                  {formatINR(tierInfo.effectiveRate)} / head
                </span>
              </div>
              <div className="w27-stepper-controls">
                <button
                  type="button"
                  className="w27-step-btn"
                  onClick={() => updateCounts(tierInfo.adults - 1, tierInfo.paidKids, tierInfo.freeKids)}
                  disabled={tierInfo.adults <= 0}
                >
                  −
                </button>
                <input
                  type="number"
                  min="0"
                  max="500"
                  className="w27-input w27-step-input"
                  value={form.adultCount}
                  onChange={(e) => updateCounts(e.target.value, tierInfo.paidKids, tierInfo.freeKids)}
                />
                <button
                  type="button"
                  className="w27-step-btn"
                  onClick={() => updateCounts(tierInfo.adults + 1, tierInfo.paidKids, tierInfo.freeKids)}
                >
                  +
                </button>
              </div>
              <div className="w27-quick-chips">
                {[1, 2, 5, 10, 20].map((num) => (
                  <button
                    key={num}
                    type="button"
                    className="w27-quick-chip"
                    onClick={() => updateCounts(num, tierInfo.paidKids, tierInfo.freeKids)}
                  >
                    {num === 10 ? "10 Group (₹1,800)" : num === 20 ? "20 Group (₹1,700)" : `${num}`}
                  </button>
                ))}
              </div>
            </div>

            <div className="w27-stepper-box">
              <div className="w27-stepper-top">
                <strong>Kids (Age 4 – 11)</strong>
                <span className="w27-badge w27-badge-gold">
                  {formatINR(tierInfo.effectiveKidsRate)} / kid
                </span>
              </div>
              <div className="w27-stepper-controls">
                <button
                  type="button"
                  className="w27-step-btn"
                  onClick={() => updateCounts(tierInfo.adults, tierInfo.paidKids - 1, tierInfo.freeKids)}
                  disabled={tierInfo.paidKids <= 0}
                >
                  −
                </button>
                <input
                  type="number"
                  min="0"
                  max="500"
                  className="w27-input w27-step-input"
                  value={form.paidKidsCount}
                  onChange={(e) => updateCounts(tierInfo.adults, e.target.value, tierInfo.freeKids)}
                />
                <button
                  type="button"
                  className="w27-step-btn"
                  onClick={() => updateCounts(tierInfo.adults, tierInfo.paidKids + 1, tierInfo.freeKids)}
                >
                  +
                </button>
              </div>
              <div className="w27-quick-chips">
                {[0, 1, 2, 3, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    className="w27-quick-chip"
                    onClick={() => updateCounts(tierInfo.adults, num, tierInfo.freeKids)}
                  >
                    {num} {num === 1 ? "Kid" : "Kids"}
                  </button>
                ))}
              </div>
            </div>

            <div className="w27-stepper-box">
              <div className="w27-stepper-top">
                <strong>Kids (Below Age 4)</strong>
                <span className="w27-badge w27-badge-free">FREE (₹0)</span>
              </div>
              <div className="w27-stepper-controls">
                <button
                  type="button"
                  className="w27-step-btn"
                  onClick={() => updateCounts(tierInfo.adults, tierInfo.paidKids, tierInfo.freeKids - 1)}
                  disabled={tierInfo.freeKids <= 0}
                >
                  −
                </button>
                <input
                  type="number"
                  min="0"
                  max="500"
                  className="w27-input w27-step-input"
                  value={form.freeKidsCount}
                  onChange={(e) => updateCounts(tierInfo.adults, tierInfo.paidKids, e.target.value)}
                />
                <button
                  type="button"
                  className="w27-step-btn"
                  onClick={() => updateCounts(tierInfo.adults, tierInfo.paidKids, tierInfo.freeKids + 1)}
                >
                  +
                </button>
              </div>
              <div className="w27-quick-chips">
                {[0, 1, 2, 3].map((num) => (
                  <button
                    key={num}
                    type="button"
                    className="w27-quick-chip"
                    onClick={() => updateCounts(tierInfo.adults, tierInfo.paidKids, num)}
                  >
                    {num} Free
                  </button>
                ))}
              </div>
            </div>
          </div>

          <h3 className="w27-card-title" style={{ marginTop: "18px" }}>
            <FiPercent /> 3. Discount (% &amp; Amount), GST &amp; Payment
          </h3>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              padding: "12px 14px",
              background: form.isFreePass ? "#ecfdf5" : "#f8fafc",
              border: form.isFreePass ? "1.5px solid #10b981" : "1.5px solid #e2e8f0",
              borderRadius: "10px",
              marginBottom: "14px",
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <input
                type="checkbox"
                checked={form.isFreePass}
                onChange={(e) => handleFreePassToggle(e.target.checked)}
                style={{ width: "17px", height: "17px", accentColor: "#059669", cursor: "pointer" }}
              />
              <div>
                <strong style={{ fontSize: "0.9rem", color: form.isFreePass ? "#065f46" : "#0f172a" }}>
                  🎁 Free Pass (All Values ₹0)
                </strong>
                <div style={{ fontSize: "0.76rem", color: form.isFreePass ? "#047857" : "#64748b" }}>
                  Sets Adult, Kids, Discount, GST &amp; Final Payable to ₹0 and tracks separately from Paid Guest Entry stats
                </div>
              </div>
            </div>
            {form.isFreePass && (
              <span className="w27-badge w27-badge-free">₹0 FREE PASS ACTIVE</span>
            )}
          </label>

          <div className="w27-form-row three">
            <div className="w27-field">
              <label>
                <span>Discount Percentage (%)</span>
                <span className="w27-badge w27-badge-muted">Auto ↔ ₹</span>
              </label>
              <input
                type="text"
                inputMode="decimal"
                className="w27-input"
                placeholder="0"
                disabled={form.isFreePass}
                value={form.isFreePass ? "0" : form.discountPercent}
                onChange={(e) => handleDiscountPercentChange(e.target.value)}
              />
              <div className="w27-quick-chips">
                {[0, 5, 10, 15, 20].map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="w27-quick-chip"
                    disabled={form.isFreePass}
                    onClick={() => handleDiscountPercentChange(String(p))}
                  >
                    {p}%
                  </button>
                ))}
              </div>
            </div>

            <div className="w27-field">
              <label>
                <span>Discount Amount (₹)</span>
                <span className="w27-badge w27-badge-muted">Auto ↔ %</span>
              </label>
              <input
                type="text"
                inputMode="decimal"
                className="w27-input"
                placeholder="0"
                disabled={form.isFreePass}
                value={form.isFreePass ? "0" : form.discountAmount}
                onChange={(e) => handleDiscountAmountChange(e.target.value)}
              />
            </div>

            <div className="w27-field">
              <label>
                <span>GST Percentage (%)</span>
                <span className="w27-badge w27-badge-gold">{formatINR(tierInfo.gstAmount)}</span>
              </label>
              <input
                type="text"
                inputMode="decimal"
                className="w27-input"
                placeholder="18"
                disabled={form.isFreePass}
                value={form.isFreePass ? "0" : form.gstPercent}
                onChange={(e) =>
                  setForm({ ...form, gstPercent: e.target.value.replace(/[^0-9.]/g, "") })
                }
              />
              <div className="w27-quick-chips">
                {[0, 5, 12, 18].map((g) => (
                  <button
                    key={g}
                    type="button"
                    className="w27-quick-chip"
                    disabled={form.isFreePass}
                    onClick={() => setForm({ ...form, gstPercent: String(g) })}
                  >
                    {g === 0 ? "0% GST" : `${g}%`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="w27-form-row">
            <div className="w27-field">
              <label>Payment Method</label>
              <select
                className="w27-select"
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              >
                <option value="Cash">💵 Cash</option>
                <option value="UPI">📱 UPI</option>
                <option value="Card">💳 Card</option>
                <option value="Bank Transfer">🏦 Bank Transfer</option>
                <option value="Complimentary">🎁 Complimentary</option>
              </select>
            </div>

            <div className="w27-field">
              <label>Payment Status</label>
              <select
                className="w27-select"
                value={form.paymentStatus}
                onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })}
              >
                <option value="PAID">✅ PAID</option>
                <option value="PENDING">⏳ PENDING</option>
              </select>
            </div>
          </div>

          <div className="w27-form-row">
            <div className="w27-field">
              <label>
                <span>Custom Adult Price (₹)</span>
                <input
                  type="checkbox"
                  disabled={form.isFreePass}
                  checked={form.useCustomRate}
                  onChange={(e) =>
                    updateCustomPricing({
                      useCustomRate: e.target.checked,
                      customUnitPrice: e.target.checked ? String(tierInfo.defaultRate || 1999) : "",
                    })
                  }
                />
              </label>
              <input
                type="number"
                min="0"
                className="w27-input"
                placeholder="Enter custom adult ticket price"
                disabled={form.isFreePass || !form.useCustomRate}
                value={form.isFreePass ? 0 : form.useCustomRate ? form.customUnitPrice : tierInfo.defaultRate}
                onChange={(e) => updateCustomPricing({ customUnitPrice: e.target.value })}
              />
            </div>

            <div className="w27-field">
              <label>
                <span>Custom Kids 4–11 Price (₹)</span>
                <input
                  type="checkbox"
                  disabled={form.isFreePass}
                  checked={form.useCustomKidsRate}
                  onChange={(e) =>
                    updateCustomPricing({
                      useCustomKidsRate: e.target.checked,
                      customKidsUnitPrice: e.target.checked ? String(DEFAULT_KIDS_4_11_PRICE) : "",
                    })
                  }
                />
              </label>
              <input
                type="number"
                min="0"
                className="w27-input"
                placeholder="Enter custom kids (4–11) price"
                disabled={form.isFreePass || !form.useCustomKidsRate}
                value={
                  form.isFreePass
                    ? 0
                    : form.useCustomKidsRate
                    ? form.customKidsUnitPrice
                    : DEFAULT_KIDS_4_11_PRICE
                }
                onChange={(e) => updateCustomPricing({ customKidsUnitPrice: e.target.value })}
              />
            </div>
          </div>

          {form.paymentMethod === "UPI" && (
            <div
              className="w27-field"
              style={{
                background: "#f8fafc",
                border: "1.5px dashed #b91c48",
                borderRadius: "12px",
                padding: "14px",
              }}
            >
              <label>
                <span>
                  <FiImage /> UPI Payment Screenshot <span className="w27-req">*</span>
                </span>
                <span className="w27-badge w27-badge-crimson">Required for UPI</span>
              </label>

              {!upiPreviewUrl ? (
                <label
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    padding: "18px 12px",
                    background: "#ffffff",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                    cursor: "pointer",
                    color: "#475569",
                    fontSize: "0.85rem",
                  }}
                >
                  <FiUpload size={22} color="#b91c48" />
                  <strong>Click to Upload UPI Payment Screenshot</strong>
                  <span style={{ fontSize: "0.75rem", color: "#64748b" }}>JPG, PNG, WEBP (max 10MB)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUpiFileChange}
                    style={{ display: "none" }}
                  />
                </label>
              ) : (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    background: "#ffffff",
                    padding: "10px",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                  }}
                >
                  <img
                    src={upiPreviewUrl}
                    alt="UPI Payment Proof Preview"
                    style={{ width: "68px", height: "68px", objectFit: "cover", borderRadius: "8px", border: "1px solid #e2e8f0" }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: "0.84rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {upiFile?.name}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                      {upiFile ? `${Math.round(upiFile.size / 1024)} KB` : ""}
                    </div>
                  </div>
                  <button type="button" className="w27-btn w27-btn-danger-outline w27-btn-sm" onClick={clearUpiFile}>
                    <FiX /> Remove
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="w27-field">
            <label>Counter Notes (Optional)</label>
            <textarea
              rows="2"
              className="w27-textarea"
              placeholder="Group reference, discount reason, table note, etc."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "12px",
              padding: "12px 14px",
              background: "#fffbeb",
              border: "1px solid #fde68a",
              borderRadius: "10px",
              marginBottom: "16px",
            }}
          >
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "9px",
                margin: 0,
                cursor: "pointer",
                fontWeight: 700,
                fontSize: "0.86rem",
                color: "#78350f",
              }}
            >
              <input
                type="checkbox"
                checked={form.sendEmail}
                onChange={(e) => setForm({ ...form, sendEmail: e.target.checked })}
              />
              Auto-generate Booking ID + QR Code &amp; Email Pass to Guest
            </label>
            <span className="w27-badge w27-badge-gold">
              <FiTag /> ID: readyahmamae202701...
            </span>
          </div>

          <button
            type="submit"
            className="w27-btn w27-btn-primary"
            style={{ width: "100%", padding: "13px 20px", fontSize: "0.98rem" }}
            disabled={submitting || tierInfo.totalHeadcount === 0}
          >
            {submitting ? (
              <>
                <FiRefreshCw /> Generating Booking ID, QR &amp; Saving...
              </>
            ) : (
              <>
                <FiSend />{" "}
                {form.isFreePass
                  ? "Create Free Pass & Generate QR (₹0)"
                  : `Create Registration & Generate QR (${formatINR(tierInfo.totalAmount)})`}
              </>
            )}
          </button>
        </form>

        {/* RIGHT COLUMN: LIVE INVOICE SUMMARY + GENERATED QR PASS */}
        <div>
          <div className="w27-summary-card">
            <h3>🧾 Live Fare, Discount &amp; GST Summary</h3>

            <div className="w27-bill-row">
              <span>Active Pricing Tier</span>
              <strong>{tierInfo.tierLabel}</strong>
            </div>

            <div className="w27-bill-row">
              <span>Adults Age 12+ ({tierInfo.adults} × {formatINR(tierInfo.effectiveRate)})</span>
              <strong>{formatINR(tierInfo.adultSubtotal)}</strong>
            </div>

            <div className="w27-bill-row">
              <span>Kids Age 4–11 ({tierInfo.paidKids} × {formatINR(tierInfo.effectiveKidsRate)})</span>
              <strong>{formatINR(tierInfo.kidsSubtotal)}</strong>
            </div>

            <div className="w27-bill-row">
              <span>Kids Below 4 ({tierInfo.freeKids} × FREE)</span>
              <strong style={{ color: "#86efac" }}>₹0 (Free)</strong>
            </div>

            <div className="w27-bill-row">
              <span>Total Guests</span>
              <strong>{tierInfo.totalHeadcount} Person(s)</strong>
            </div>

            <div className="w27-bill-row">
              <span>Base Fare</span>
              <strong>{formatINR(tierInfo.baseAmount)}</strong>
            </div>

            <div className="w27-bill-row discount">
              <span>Discount ({tierInfo.discPct}%)</span>
              <strong>− {formatINR(tierInfo.discAmt)}</strong>
            </div>

            <div className="w27-bill-row">
              <span>Taxable Value</span>
              <strong>{formatINR(tierInfo.taxableAmount)}</strong>
            </div>

            <div className="w27-bill-row">
              <span>GST ({tierInfo.gstPct}%)</span>
              <strong>+ {formatINR(tierInfo.gstAmount)}</strong>
            </div>

            <div className="w27-bill-total">
              <span>Final Payable</span>
              <strong>{formatINR(tierInfo.totalAmount)}</strong>
            </div>

            {/* GENERATED PASS RESULT */}
            {createdBooking && (
              <div className="w27-pass-result">
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    color: "#059669",
                    fontWeight: 800,
                    fontSize: "0.86rem",
                  }}
                >
                  <FiCheckCircle /> Booking Pass Generated!
                </div>
                <div className="w27-booking-id-box">{createdBooking.booking_id}</div>

                {createdBooking.qr_code && (
                  <img
                    src={createdBooking.qr_code}
                    alt={`QR for ${createdBooking.booking_id}`}
                    className="w27-qr-preview"
                  />
                )}

                <div style={{ fontSize: "0.84rem", color: "#334155", marginBottom: "10px" }}>
                  <strong>{createdBooking.name}</strong> • {createdBooking.phone}
                  <br />
                  {createdBooking.adult_count} Adults / {createdBooking.kids_count} Kids •{" "}
                  <strong>{formatINR(createdBooking.total_amount)}</strong>
                </div>

                <div style={{ marginBottom: "12px" }}>
                  {createdBooking.email_sent ? (
                    <span className="w27-badge w27-badge-free">
                      <FiMail /> QR Email Sent to {createdBooking.email}
                    </span>
                  ) : (
                    <span className="w27-badge w27-badge-gold">
                      Email not sent {createdBooking.email_error ? `(${createdBooking.email_error})` : ""}
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="w27-btn w27-btn-gold w27-btn-sm"
                    disabled={downloadingPdf}
                    onClick={async () => {
                      setDownloadingPdf(true);
                      try {
                        await downloadWelcome2027TicketPdf(createdBooking);
                        toast.success(`Downloaded ${createdBooking.booking_id} Ticket PDF`);
                      } catch (err) {
                        toast.error(err?.message || "PDF download failed");
                      } finally {
                        setDownloadingPdf(false);
                      }
                    }}
                  >
                    <FiDownload /> {downloadingPdf ? "Generating..." : "Download Ticket PDF"}
                  </button>
                  <button
                    type="button"
                    className="w27-btn w27-btn-secondary w27-btn-sm"
                    onClick={() => downloadQR(createdBooking)}
                  >
                    <FiDownload /> Download QR
                  </button>
                  {createdBooking.email && (
                    <button
                      type="button"
                      className="w27-btn w27-btn-primary w27-btn-sm"
                      onClick={handleResendEmail}
                      disabled={resendingEmail}
                    >
                      <FiMail /> {resendingEmail ? "Sending..." : "Send / Resend QR Email"}
                    </button>
                  )}
                  <button
                    type="button"
                    className="w27-btn w27-btn-gold w27-btn-sm"
                    onClick={() => setCreatedBooking(null)}
                  >
                    <FiPlus /> Clear Card
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
