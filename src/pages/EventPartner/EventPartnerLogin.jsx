import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiLock, FiUser, FiArrowRight, FiUsers, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import '../EventAdmin/EventAdmin.css';

export default function EventPartnerLogin() {
  const navigate = useNavigate();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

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
              <label className="ea-form-label">Partner Email / Code</label>
              <div style={{ position: 'relative' }}>
                <FiUser style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="text"
                  className="ea-form-control"
                  style={{ paddingLeft: '38px' }}
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="Enter partner email or code"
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
