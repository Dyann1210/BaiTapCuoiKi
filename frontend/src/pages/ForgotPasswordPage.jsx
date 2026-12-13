import React, { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1); // 1: Nhập email nhận OTP | 2: Nhập OTP & mật khẩu mới
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/auth/forgot-password`, { email });
      setMessage({ type: 'success', text: res.data.message || 'Đã gửi mã OTP' });
      setStep(2);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Gửi OTP thất bại' });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/auth/reset-password`, {
        email,
        otp,
        newPassword,
      });
      setMessage({ type: 'success', text: res.data.message || 'Đổi mật khẩu thành công' });
      setOtp('');
      setNewPassword('');
      setStep(1);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Đổi mật khẩu thất bại' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: '48px auto', padding: 24, border: '1px solid #e2e8f0', borderRadius: 8, fontFamily: 'sans-serif' }}>
      <h2 style={{ marginTop: 0 }}>Quên mật khẩu</h2>

      {message.text && (
        <div
          style={{
            padding: 10,
            marginBottom: 14,
            borderRadius: 6,
            color: '#fff',
            backgroundColor: message.type === 'error' ? '#dc2626' : '#16a34a',
          }}
        >
          {message.text}
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleSendOtp}>
          <label style={{ display: 'block', marginBottom: 6 }}>Email tài khoản</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nhapemail@gmail.com"
            style={{ width: '100%', padding: 10, marginBottom: 14, borderRadius: 6, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', padding: 10, borderRadius: 6, border: 'none', backgroundColor: '#2563eb', color: '#fff', cursor: 'pointer' }}
          >
            {loading ? 'Đang gửi OTP...' : 'Gửi mã OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword}>
          <p style={{ fontSize: 14, color: '#475569' }}>
            Mã OTP đã gửi tới: <b>{email}</b>
          </p>

          <label style={{ display: 'block', marginBottom: 6 }}>Mã OTP (6 số)</label>
          <input
            type="text"
            required
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="123456"
            style={{ width: '100%', padding: 10, marginBottom: 12, borderRadius: 6, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
          />

          <label style={{ display: 'block', marginBottom: 6 }}>Mật khẩu mới (tối thiểu 6 ký tự)</label>
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="******"
            style={{ width: '100%', padding: 10, marginBottom: 14, borderRadius: 6, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', padding: 10, marginBottom: 8, borderRadius: 6, border: 'none', backgroundColor: '#16a34a', color: '#fff', cursor: 'pointer' }}
          >
            {loading ? 'Đang cập nhật...' : 'Xác nhận đổi mật khẩu'}
          </button>

          <button
            type="button"
            onClick={() => setStep(1)}
            style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #cbd5e1', backgroundColor: '#fff', cursor: 'pointer' }}
          >
            Quay lại nhập email khác
          </button>
        </form>
      )}
    </div>
  );
}