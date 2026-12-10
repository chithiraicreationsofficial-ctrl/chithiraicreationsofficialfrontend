/**
 * Shared helpers for downloading Excel-compatible (.xls) spreadsheets
 * and copying structured text cleanly with an offline DOM fallback.
 */

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * Generates and downloads an Excel (.xls) workbook from tabular headers and rows.
 * Preserves strings (like phone numbers and booking IDs) as text so Excel won't truncate digits.
 */
export function downloadExcelFile({
  filename = "export",
  sheetName = "Sheet1",
  headers = [],
  rows = [],
}) {
  const safeSheet = escapeHtml(sheetName).slice(0, 31) || "Sheet1";
  const headerCells = headers
    .map(
      (h) =>
        `<th style="background-color:#7f1d1d;color:#ffffff;font-weight:bold;border:1px solid #d1d5db;padding:8px 10px;text-align:left;">${escapeHtml(h)}</th>`
    )
    .join("");

  const bodyRows = rows
    .map((row) => {
      const cells = row
        .map((cell) => {
          const text = escapeHtml(cell);
          return `<td style="border:1px solid #e5e7eb;padding:6px 10px;mso-number-format:'\\@';">${text}</td>`;
        })
        .join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");

  const workbookHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:x="urn:schemas-microsoft-com:office:excel"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="UTF-8" />
  <!--[if gte mso 9]><xml>
    <x:ExcelWorkbook>
      <x:ExcelWorksheets>
        <x:ExcelWorksheet>
          <x:Name>${safeSheet}</x:Name>
          <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
        </x:ExcelWorksheet>
      </x:ExcelWorksheets>
    </x:ExcelWorkbook>
  </xml><![endif]-->
</head>
<body>
  <table border="1" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:12px;">
    <thead><tr>${headerCells}</tr></thead>
    <tbody>${bodyRows}</tbody>
  </table>
</body>
</html>`;

  const blob = new Blob(["\uFEFF" + workbookHtml], {
    type: "application/vnd.ms-excel;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".xls") ? filename : `${filename}.xls`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Copies plain text to clipboard using navigator.clipboard with textarea fallback.
 */
export async function copyTextToClipboard(text) {
  const value = String(text ?? "");
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch (_) {
      // Fallback below
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(textarea);
  return ok;
}
