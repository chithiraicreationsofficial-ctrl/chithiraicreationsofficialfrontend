import React, { useState, useEffect } from 'react';
import {
  FiPieChart, FiDownload, FiPrinter, FiFileText, FiRefreshCw,
  FiCheckCircle, FiDollarSign, FiTrendingUp, FiAward
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminReports() {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await eventService.getReports();
      if (res.data?.success) {
        setReportData(res.data);
      }
    } catch (err) {
      toast.error('Failed to generate financial reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = (type = 'event') => {
    if (!reportData) return;

    if (type === 'event') {
      const headers = ['Event Name', 'Category', 'Event Date', 'Estimated Budget', 'Sponsor Collections', 'Partner Contributions', 'Total Income', 'Actual Expenses', 'Net Surplus / Deficit', 'Status'];
      const rows = (reportData.eventReports || []).map((e) => [
        `"${e.name}"`,
        `"${e.category}"`,
        e.event_date,
        e.estimated_budget,
        e.sponsor_collected,
        e.partner_collected,
        e.totalIncome,
        e.actual_expenses,
        e.netSurplus,
        e.status
      ]);
      downloadCSV('Event_Closing_Financial_Report', headers, rows);
    } else {
      const headers = ['Partner Code', 'Partner Name', 'Designation', 'Total Contributed (INR)', 'Total Expenses Filed', 'Reimbursements Settled'];
      const rows = (reportData.partnerReports || []).map((p) => [
        p.partner_code,
        `"${p.name}"`,
        `"${p.designation}"`,
        p.total_contributed,
        p.total_expenses_submitted,
        p.total_reimbursed
      ]);
      downloadCSV('Partner_Equity_And_Expenses_Report', headers, rows);
    }
  };

  const downloadCSV = (filename, headers, rows) => {
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Report exported as CSV!');
  };

  if (loading) {
    return (
      <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
        <FiRefreshCw className="ea-spin" style={{ fontSize: '2rem', marginBottom: '12px', animation: 'spin 1s linear infinite' }} />
        <p>Generating Consolidated Financial Statements...</p>
      </div>
    );
  }

  const financials = reportData?.financials || {};
  const eventReports = reportData?.eventReports || [];
  const partnerReports = reportData?.partnerReports || [];

  return (
    <div>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 style={{ margin: 0, fontWeight: '800' }}>Executive Financial Statements & Reports</h4>
          <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
            Consolidated event closing audits, partner-wise contribution summaries, and balance sheets.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={fetchReports} className="ea-btn ea-btn-secondary" title="Refresh">
            <FiRefreshCw />
          </button>
          <button onClick={handlePrint} className="ea-btn ea-btn-secondary">
            <FiPrinter /> Print / PDF View
          </button>
          <button onClick={() => handleExportCSV('event')} className="ea-btn ea-btn-primary">
            <FiDownload /> Export Event CSV
          </button>
        </div>
      </div>

      {/* Financial Summary KPIs */}
      <div className="ea-kpi-grid">
        <div className="ea-kpi-card">
          <div className="ea-kpi-icon emerald"><FiTrendingUp /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Gross Income Collected</div>
            <div className="ea-kpi-value" style={{ color: '#059669' }}>
              ₹{(financials.totalCollectedIncome || 0).toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Sponsors + Partner pool</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon rose"><FiDollarSign /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Approved Event Expenditure</div>
            <div className="ea-kpi-value" style={{ color: '#dc2626' }}>
              ₹{(financials.totalApprovedExpenses || 0).toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">All event fund debits</div>
          </div>
        </div>

        <div className="ea-kpi-card">
          <div className="ea-kpi-icon indigo"><FiCheckCircle /></div>
          <div className="ea-kpi-details">
            <div className="ea-kpi-label">Net Available Liquidity</div>
            <div className="ea-kpi-value" style={{ color: '#4f46e5' }}>
              ₹{(financials.totalAvailableFunds || 0).toLocaleString('en-IN')}
            </div>
            <div className="ea-kpi-sub">Cash balance available</div>
          </div>
        </div>
      </div>

      {/* Event Closing Financial Report */}
      <div className="ea-card">
        <div className="ea-card-header">
          <h5>🎪 Event-wise Financial Statement & Closing Audits</h5>
          <button onClick={() => handleExportCSV('event')} className="ea-btn ea-btn-secondary ea-btn-sm">
            <FiDownload /> Download CSV
          </button>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Event Name</th>
                <th>Category & Date</th>
                <th>Estimated Budget</th>
                <th>Sponsorships</th>
                <th>Partner Contrib</th>
                <th>Total Income</th>
                <th>Actual Spent</th>
                <th>Surplus / Deficit</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {eventReports.map((e) => (
                <tr key={e.id}>
                  <td>
                    <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>{e.name}</strong>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.82rem' }}>{e.category}</div>
                    <span style={{ fontSize: '0.74rem', color: '#64748b' }}>{e.event_date}</span>
                  </td>
                  <td>₹{parseFloat(e.estimated_budget).toLocaleString('en-IN')}</td>
                  <td style={{ color: '#059669', fontWeight: '600' }}>
                    ₹{parseFloat(e.sponsor_collected).toLocaleString('en-IN')}
                  </td>
                  <td style={{ color: '#4f46e5', fontWeight: '600' }}>
                    ₹{parseFloat(e.partner_collected).toLocaleString('en-IN')}
                  </td>
                  <td>
                    <strong style={{ color: '#059669', fontSize: '0.95rem' }}>
                      ₹{e.totalIncome?.toLocaleString('en-IN')}
                    </strong>
                  </td>
                  <td style={{ color: '#dc2626', fontWeight: '700' }}>
                    ₹{parseFloat(e.actual_expenses).toLocaleString('en-IN')}
                  </td>
                  <td>
                    <strong style={{
                      fontSize: '0.95rem',
                      color: e.netSurplus >= 0 ? '#059669' : '#dc2626'
                    }}>
                      {e.netSurplus >= 0 ? '+' : ''}₹{e.netSurplus?.toLocaleString('en-IN')}
                    </strong>
                  </td>
                  <td>
                    <span className="ea-badge ea-badge-success">{e.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Partner Performance & Accounts Summary */}
      <div className="ea-card">
        <div className="ea-card-header">
          <h5>👥 Partner Equity Contributions & Expense Audit Summary</h5>
          <button onClick={() => handleExportCSV('partner')} className="ea-btn ea-btn-secondary ea-btn-sm">
            <FiDownload /> Download CSV
          </button>
        </div>

        <div className="ea-table-responsive">
          <table className="ea-table">
            <thead>
              <tr>
                <th>Partner ID</th>
                <th>Partner Name</th>
                <th>Designation</th>
                <th>Equity Contributed</th>
                <th>Expenses Filed</th>
                <th>Reimbursements Settled</th>
                <th>Standing</th>
              </tr>
            </thead>
            <tbody>
              {partnerReports.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.partner_code}</strong></td>
                  <td><strong style={{ color: '#0f172a' }}>{p.name}</strong></td>
                  <td><span className="ea-badge ea-badge-slate">{p.designation}</span></td>
                  <td style={{ color: '#059669', fontWeight: '700' }}>
                    ₹{parseFloat(p.total_contributed || 0).toLocaleString('en-IN')}
                  </td>
                  <td>
                    ₹{parseFloat(p.total_expenses_submitted || 0).toLocaleString('en-IN')}
                  </td>
                  <td style={{ color: '#4f46e5', fontWeight: '600' }}>
                    ₹{parseFloat(p.total_reimbursed || 0).toLocaleString('en-IN')}
                  </td>
                  <td>
                    <span className="ea-badge ea-badge-success"><FiCheckCircle /> Verified</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
