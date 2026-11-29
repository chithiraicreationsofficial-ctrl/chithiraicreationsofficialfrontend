import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiLock, FiMail, FiShield, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { eventService } from '../../services/eventMgmtService';
import './EventAdmin.css';

export default function EventAdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('superadmin@chitricreations.com');
  const [password, setPassword] = useState('SuperAdmin123!');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }

    try {
      setLoading(true);
      const res = await eventService.adminLogin(email, password);
      if (res.data?.success) {
        localStorage.setItem('eventAdminToken', res.data.token);
        localStorage.setItem('eventAdminUser', JSON.stringify(res.data.user));
        toast.success('Welcome Super Admin!');
        navigate('/eventadmin/dashboard');
      } else {
        toast.error(res.data?.message || 'Login failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid Super Admin credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = () => {
    setEmail('superadmin@chitricreations.com');
    setPassword('SuperAdmin123!');
    toast.success('Super Admin demo credentials filled!');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at top right, #1e1b4b 0%, #0f172a 100%)',
      padding: '20px',
      color: '#f8fafc',
      fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '460px',
        background: '#ffffff',
        borderRadius: '20px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        color: '#0f172a',
        overflow: 'hidden'
      }}>
        {/* Top Header Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
          padding: '32px 28px',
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
            margin: '0 auto 14px auto',
            fontSize: '1.6rem'
          }}>
            <FiShield />
          </div>
          <h3 style={{ margin: '0 0 6px 0', fontWeight: '800', fontSize: '1.4rem' }}>
            Event Super Admin Portal
          </h3>
          <p style={{ margin: 0, fontSize: '0.86rem', opacity: 0.9 }}>
            Centralized Event Management & Financial Tracking System
          </p>
        </div>

        {/* Form Body */}
        <div style={{ padding: '30px 28px' }}>
          <form onSubmit={handleSubmit}>
            <div className="ea-form-group">
              <label className="ea-form-label">Super Admin Email</label>
              <div style={{ position: 'relative' }}>
                <FiMail style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="email"
                  className="ea-form-control"
                  style={{ paddingLeft: '38px' }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="superadmin@chitricreations.com"
                  required
                />
              </div>
            </div>

            <div className="ea-form-group" style={{ marginBottom: '22px' }}>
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
              className="ea-btn ea-btn-primary"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '0.95rem',
                justifyContent: 'center',
                borderRadius: '10px'
              }}
            >
              {loading ? 'Authenticating...' : <>Sign In to Super Admin <FiArrowRight /></>}
            </button>
          </form>

          {/* Quick Demo Fill */}
          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #f1f5f9', textAlign: 'center' }}>
            <button
              type="button"
              onClick={handleQuickFill}
              style={{
                background: '#f8fafc',
                border: '1px solid #cbd5e1',
                padding: '7px 14px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: '600',
                color: '#4f46e5',
                cursor: 'pointer'
              }}
            >
              ⚡ 1-Click Fill Super Admin Credentials
            </button>
          </div>

          <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.82rem', color: '#64748b' }}>
            Are you one of the 10 Partners?{' '}
            <Link to="/eventpartners/login" style={{ color: '#4f46e5', fontWeight: '700', textDecoration: 'none' }}>
              Sign In to Partner Portal ➔
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
