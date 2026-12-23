import html2pdf from "html2pdf.js";
import QRCode from "qrcode";
import bullPointingImg from "../assets/bull_3_pointing.png";

const escapeHtml = (val) =>
  String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * Generates and downloads a Ready Ah Maame - Welcome 2027 Official VIP Pass PDF
 * styled identically to the booking ticket email template, including QR code,
 * guest/ticket breakdown, and full entry rules & no-refund policy.
 */
export async function downloadWelcome2027TicketPdf(booking) {
  if (!booking?.booking_id) {
    throw new Error("Booking details missing");
  }

  let qrSrc = booking.qr_code || "";
  if (!qrSrc) {
    const fallbackUrl =
      booking.qr_payload ||
      `${window.location.origin}/readyamamaey?${
        booking.encrypted_token
          ? `a=${encodeURIComponent(booking.encrypted_token)}`
          : `booking_id=${encodeURIComponent(booking.booking_id)}`
      }`;
    qrSrc = await QRCode.toDataURL(fallbackUrl, {
      width: 300,
      margin: 2,
      color: { dark: "#2b060b", light: "#ffffff" },
    });
  }

  const adultCount = Number(booking.adult_count || 0);
  const kidsCount = Number(booking.kids_count || 0);
  const paidKidsCount = Number(booking.paid_kids_count || 0);
  const freeKidsCount =
    paidKidsCount === 0 && Number(booking.free_kids_count || 0) === 0 && kidsCount > 0
      ? kidsCount
      : Number(booking.free_kids_count || 0);
  const kidsBreakdown = [];
  if (paidKidsCount > 0) kidsBreakdown.push(`${paidKidsCount} Age 4–11`);
  if (freeKidsCount > 0) kidsBreakdown.push(`${freeKidsCount} Below 4 Free`);
  const kidsLabel = kidsBreakdown.length > 0 ? `${kidsCount} (${kidsBreakdown.join(", ")})` : `${kidsCount}`;
  const totalTickets = Number(booking.total_headcount || adultCount + kidsCount);
  const contactLine = [booking.phone, booking.email].filter(Boolean).join(" • ");
  const paymentBadge =
    booking.payment_status && booking.payment_method
      ? `${booking.payment_method} • ${booking.payment_status}`
      : booking.payment_status || "PAID";

  const host = document.createElement("div");
  host.style.cssText =
    "position:fixed;top:0;left:0;width:620px;z-index:-9999;pointer-events:none;background:#f4ede2;padding:12px;";

  host.innerHTML = `
    <div id="w27-ticket-pdf-root" style="width:596px;margin:0 auto;background-color:#fffaf2;border:2px solid #b91c48;border-radius:18px;overflow:hidden;font-family:'Segoe UI',Arial,sans-serif;color:#1e0a0e;">
      <!-- TOP MAROON & GOLD HERO WITH BULL MASCOT -->
      <div style="background:linear-gradient(135deg,#2b060b 0%,#7a112c 100%);padding:18px 22px 14px;border-bottom:4px solid #f7d05b;display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div style="flex:1;text-align:left;">
          <div style="display:inline-block;background-color:#f7d05b;color:#2b060b;font-size:10px;font-weight:900;letter-spacing:1.4px;padding:4px 10px;border-radius:999px;text-transform:uppercase;margin-bottom:7px;">
            OFFICIAL VIP ENTRY PASS
          </div>
          <div style="font-size:24px;line-height:1.12;font-weight:900;color:#ffffff;margin-bottom:4px;">
            READY ah maame
          </div>
          <div style="font-size:15px;font-weight:800;color:#fde68a;margin-bottom:5px;">
            Welcome 2027 • New Year Vibe Party
          </div>
          <div style="font-size:11.5px;color:#ffe4e6;line-height:1.45;">
            100% Non-Alcoholic Celebration<br/>
            📅 <strong>31 Dec 2026</strong> &bull; 📍 <strong>Party Hall, Madurai</strong>
          </div>
        </div>
        <div style="flex-shrink:0;text-align:right;">
          <img src="${bullPointingImg}" alt="Ready Ah Maame Bull" style="height:128px;width:auto;display:block;" />
        </div>
      </div>

      <!-- GREETING & QR BOARDING PASS STUB -->
      <div style="padding:18px 22px 14px;background-color:#fffaf2;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <div style="font-size:16px;font-weight:800;color:#2b060b;">
            Hey ${escapeHtml(booking.name || "Guest")}! 🎉
          </div>
          <div style="background-color:#dcfce7;color:#166534;border:1px solid #86efac;border-radius:999px;padding:3px 10px;font-size:10.5px;font-weight:800;">
            ${escapeHtml(paymentBadge)}
          </div>
        </div>
        <div style="font-size:12.5px;line-height:1.45;color:#4a252c;margin-bottom:14px;">
          Your official pass for <strong>Ready Ah Maame – Welcome 2027</strong> is confirmed. Present this Booking ID &amp; QR code at the venue gate for check-in.
        </div>

        <!-- QR STUB CARD -->
        <div style="background-color:#ffffff;border:2px dashed #b91c48;border-radius:14px;padding:14px 14px;text-align:center;margin-bottom:14px;">
          <div style="font-size:10px;font-weight:800;letter-spacing:1.6px;color:#881337;text-transform:uppercase;margin-bottom:5px;">
            BOOKING ID
          </div>
          <div style="display:inline-block;background-color:#2b060b;color:#fde68a;padding:6px 14px;border-radius:8px;font-family:'Courier New',monospace;font-size:16px;font-weight:900;letter-spacing:0.8px;margin-bottom:10px;">
            ${escapeHtml(booking.booking_id)}
          </div>
          <div>
            <img src="${qrSrc}" alt="Entry QR Code" style="width:150px;height:150px;border:3px solid #2b060b;border-radius:10px;display:block;margin:0 auto 8px;background:#ffffff;" />
          </div>
          <div style="font-size:11.5px;font-weight:700;color:#7a112c;">
            Scan at Entry Gate • Keep this pass handy
          </div>
        </div>

        <!-- TICKET SUMMARY TABLE -->
        <table cellspacing="0" cellpadding="0" style="width:100%;background-color:#ffffff;border:1.5px solid #e7d8c5;border-radius:10px;border-collapse:collapse;overflow:hidden;">
          <tr>
            <td style="padding:9px 14px;border-bottom:1px solid #f1e6d8;font-size:12.5px;font-weight:700;color:#7a112c;">Guest Name</td>
            <td style="padding:9px 14px;border-bottom:1px solid #f1e6d8;font-size:13px;font-weight:800;color:#1e0a0e;text-align:right;">${escapeHtml(booking.name || "")}</td>
          </tr>
          <tr>
            <td style="padding:9px 14px;border-bottom:1px solid #f1e6d8;font-size:12.5px;font-weight:700;color:#7a112c;">Contact</td>
            <td style="padding:9px 14px;border-bottom:1px solid #f1e6d8;font-size:12px;font-weight:600;color:#1e0a0e;text-align:right;">${escapeHtml(contactLine)}</td>
          </tr>
          <tr>
            <td style="padding:9px 14px;border-bottom:1px solid #f1e6d8;font-size:12.5px;font-weight:700;color:#7a112c;">Ticket Count</td>
            <td style="padding:9px 14px;border-bottom:1px solid #f1e6d8;font-size:13px;font-weight:800;color:#1e0a0e;text-align:right;">
              Adult - ${adultCount}, Kids - ${kidsLabel}
            </td>
          </tr>
          <tr>
            <td style="padding:10px 14px;font-size:13px;font-weight:800;color:#2b060b;background-color:#fef3c7;">Total Tickets</td>
            <td style="padding:10px 14px;font-size:15px;font-weight:900;color:#881337;text-align:right;background-color:#fef3c7;">
              Ticket - ${totalTickets}
            </td>
          </tr>
        </table>

        <!-- STRICT ENTRY RULES & NO REFUND NOTICE -->
        <div style="margin-top:14px;background-color:#fff1f2;border:2px solid #e11d48;border-radius:10px;padding:12px 14px;text-align:left;">
          <div style="font-size:11.5px;font-weight:900;color:#9f1239;letter-spacing:0.5px;text-transform:uppercase;margin-bottom:6px;">
            ⚠️ IMPORTANT ENTRY RULES &amp; POLICY (PLEASE READ)
          </div>
          <ul style="margin:0;padding-left:16px;font-size:11.5px;line-height:1.55;color:#4c0519;">
            <li style="margin-bottom:3px;">
              <strong>Alcohol Strictly Not Allowed:</strong> This is a <strong>100% Non-Alcoholic Celebration</strong>. Any guest found intoxicated / after drinking alcohol or carrying alcohol will be <strong>strictly denied entry</strong> at the gate.
            </li>
            <li style="margin-bottom:3px;">
              <strong>Strictly No Refund Policy:</strong> Tickets once issued are <strong>non-refundable and non-cancellable</strong> under any circumstances (including denied entry due to alcohol rules or no-show).
            </li>
            <li style="margin-bottom:3px;">
              <strong>Group Split Entry Allowed:</strong> Group bookings can check in in waves using this same QR pass until all booked tickets are scanned.
            </li>
            <li>
              <strong>Safety &amp; Gate Verification:</strong> Please carry this pass (digital or printed PDF) and cooperate with venue security &amp; Chithirai Creations coordinators at Party Hall, Madurai.
            </li>
          </ul>
        </div>
      </div>

      <!-- FOOTER -->
      <div style="background-color:#2b060b;padding:11px 16px;text-align:center;font-size:11px;color:#fde68a;border-top:2px solid #f7d05b;">
        Chithirai Creations • Madurai &nbsp;|&nbsp; Bookings: +91 70102 40042 &nbsp;|&nbsp; Bulk: +91 81899 86901 &nbsp;|&nbsp; chithiraicreationsofficial@gmail.com
      </div>
    </div>
  `;

  document.body.appendChild(host);
  try {
    const imgs = Array.from(host.querySelectorAll("img"));
    await Promise.all(
      imgs.map(
        (img) =>
          new Promise((resolve) => {
            if (img.complete) return resolve();
            img.onload = resolve;
            img.onerror = resolve;
          })
      )
    );

    const target = host.querySelector("#w27-ticket-pdf-root");
    await html2pdf()
      .set({
        margin: [6, 6, 6, 6],
        filename: `${booking.booking_id}-vip-pass.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false, backgroundColor: "#f4ede2" },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      })
      .from(target)
      .save();
  } finally {
    document.body.removeChild(host);
  }
}
