import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiLock, FiUser, FiArrowRight, FiUsers, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import '../EventAdmin/EventAdmin.css';

export default function EventPartnerLogin() {
  const navigate = useNavigate();
  const [loginId, setLoginId] = useState('partner1@chitricreations.com');
  const [password, setPassword] = useState('Partner123!');
  const [loading, setLoading] = useState(false);

  // 10 Partners presets
  const partnerPresets = [
    { code: 'PARTNER-01', name: 'Anand Kumar', email: 'partner1@chitricreations.com', role: 'Managing Partner' },
    { code: 'PARTNER-02', name: 'Priya Sundaram', email: 'partner2@chitricreations.com', role: 'Finance Partner' },
    { code: 'PARTNER-03', name: 'Rajesh Kannan', email: 'partner3@chitricreations.com', role: 'Operations Partner' },
    { code: 'PARTNER-04', name: 'Divya Bharathi', email: 'partner4@chitricreations.com', role: 'Marketing Partner' },
    { code: 'PARTNER-05', name: 'Karthik Raja', email: 'partner5@chitricreations.com', role: 'Sponsorship Partner' },
    { code: 'PARTNER-06', name: 'Meenakshi Iyer', email: 'partner6@chitricreations.com', role: 'Logistics Partner' },
    { code: 'PARTNER-07', name: 'Vignesh Waran', email: 'partner7@chitricreations.com', role: 'Venue Partner' },
    { code: 'PARTNER-08', name: 'Sneha Reddy', email: 'partner8@chitricreations.com', role: 'Hospitality Partner' },
    { code: 'PARTNER-09', name: 'Suresh Babu', email: 'partner9@chitricreations.com', role: 'Vendor Partner' },
    { code: 'PARTNER-10', name: 'Kripa Shankari', email: 'partner10@chitricreations.com', role: 'Creative Partner' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!loginId || !password) {
      toast.error('Please enter Partner Email / Code and password');
      return;
    }

    try {
      setLoading(true);
      const res = await eventService.partnerLogin(loginId, password);
      if (res.data?.success) {
        localStorage.setItem('eventPartnerToken', res.data.token);
        localStorage.setItem('eventPartnerProfile', JSON.stringify(res.data.partner));
        toast.success(`Welcome ${res.data.partner.name}!`);
        navigate('/eventpartners/dashboard');
      } else {
        toast.error(res.data?.message || 'Login failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid partner credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPartnerPreset = (p) => {
    setLoginId(p.email);
    setPassword('Partner123!');
    toast.success(`Selected ${p.name} (${p.code})`);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at top left, #064e3b 0%, #0f172a 100%)',
      padding: '20px',
      color: '#f8fafc',
      fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '500px',
        background: '#ffffff',
        borderRadius: '20px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        color: '#0f172a',
        overflow: 'hidden'
      }}>
        {/* Top Header */}
        <div style={{
          background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
          padding: '30px 28px',
          color: '#ffffff',
          textAlign: 'center'
        }}>
          <div style={{
            width: '54px',
            height: '54px',
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px auto',
            fontSize: '1.6rem'
          }}>
            <FiUsers />
          </div>
          <h3 style={{ margin: '0 0 6px 0', fontWeight: '800', fontSize: '1.4rem' }}>
            Executive Partner Portal
          </h3>
          <p style={{ margin: 0, fontSize: '0.86rem', opacity: 0.95 }}>
            Personalized Event Management & Financial Dashboard for 10 Partners
          </p>
        </div>

        {/* Form Body */}
        <div style={{ padding: '28px' }}>
          <form onSubmit={handleSubmit}>
            <div className="ea-form-group">
              <label className="ea-form-label">Partner Email / Code (e.g. PARTNER-01)</label>
              <div style={{ position: 'relative' }}>
                <FiUser style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="text"
                  className="ea-form-control"
                  style={{ paddingLeft: '38px' }}
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="partner1@chitricreations.com or PARTNER-01"
                  required
                />
              </div>
            </div>

            <div className="ea-form-group" style={{ marginBottom: '20px' }}>
              <label className="ea-form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <FiLock style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="password"
                  className="ea-form-control"
                  style={{ paddingLeft: '38px' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="ea-btn ea-btn-success"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '0.95rem',
                justifyContent: 'center',
                borderRadius: '10px'
              }}
            >
              {loading ? 'Signing in...' : <>Sign In to Partner Portal <FiArrowRight /></>}
            </button>
          </form>

          {/* 1-Click Fast Partner Switcher for Testing */}
          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #f1f5f9' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '8px' }}>
              ⚡ 1-Click Select Any Partner to Test:
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
              {partnerPresets.slice(0, 6).map((p) => (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => handleSelectPartnerPreset(p)}
                  style={{
                    background: loginId === p.email ? '#ecfdf5' : '#f8fafc',
                    borderColor: loginId === p.email ? '#10b981' : '#cbd5e1',
                    border: '1px solid',
                    borderRadius: '7px',
                    padding: '5px 8px',
                    textAlign: 'left',
                    fontSize: '0.74rem',
                    cursor: 'pointer'
                  }}
                >
                  <strong style={{ color: '#0f172a', display: 'block' }}>{p.name}</strong>
                  <span style={{ color: '#059669' }}>{p.code}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.82rem', color: '#64748b' }}>
            Are you the Super Admin?{' '}
            <Link to="/eventadmin/login" style={{ color: '#059669', fontWeight: '700', textDecoration: 'none' }}>
              Sign In to Super Admin Portal ➔
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
