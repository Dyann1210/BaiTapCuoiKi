import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';


export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-14 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
      <h1 className="text-2xl font-bold mb-1">Đăng nhập</h1>
      <p className="text-sm text-slate-500 mb-6">Hệ thống lớp học trực tuyến</p>
      {error && <div className="mb-4 p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          required
          placeholder="Email"
          className="w-full border rounded-lg px-3 py-2"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          type="password"
          required
          placeholder="Mật khẩu"
          className="w-full border rounded-lg px-3 py-2"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <div className="flex justify-end mb-4">
  <Link to="/forgot-password" className="text-sm text-indigo-600 hover:underline">
    Quên mật khẩu?
  </Link>
</div>

<button
  type="submit"
  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg font-medium"
>
  Đăng nhập
</button>
      </form>
      <p className="text-sm text-slate-600 mt-5 text-center">
        Chưa có tài khoản? <Link to="/register" className="text-indigo-600 font-medium">Đăng ký</Link>
      </p>
    </div>
  );
}