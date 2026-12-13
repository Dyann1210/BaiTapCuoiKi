import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [toast, setToast] = useState({ type: '', text: '' });

  // Đổi 'token' thành key lưu token thực tế của bạn nếu khác (ví dụ 'accessToken')
  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  };

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: '', text: '' }), 3500);
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/admin/users`, {
        headers: getAuthHeaders(),
        params: {
          role: roleFilter || undefined,
          search: search.trim() || undefined,
        },
      });
      setUsers(res.data.users || []);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Không tải được danh sách người dùng');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleLock = async (user) => {
    const actionLabel = user.isActive ? 'khóa' : 'mở khóa';
    const confirmed = window.confirm(`Bạn có chắc muốn ${actionLabel} tài khoản "${user.email}"?`);
    if (!confirmed) return;

    setBusyId(user._id);
    try {
      const res = await axios.patch(
        `${API_BASE_URL}/admin/users/${user._id}/toggle-lock`,
        {},
        { headers: getAuthHeaders() }
      );

      const updatedUser = res.data.user;
      setUsers((prev) => prev.map((u) => (u._id === user._id ? updatedUser : u)));
      showToast('success', res.data.message || `Đã ${actionLabel} tài khoản`);
    } catch (err) {
      showToast('error', err.response?.data?.message || `Lỗi khi ${actionLabel} tài khoản`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div style={{ maxWidth: 1000, margin: '32px auto', padding: '0 16px', fontFamily: 'sans-serif' }}>
      <h2>Quản lý người dùng (Admin)</h2>

      {toast.text && (
        <div
          style={{
            padding: '10px 14px',
            marginBottom: 16,
            borderRadius: 6,
            color: '#fff',
            backgroundColor: toast.type === 'error' ? '#dc2626' : '#16a34a',
          }}
        >
          {toast.text}
        </div>
      )}

      {/* Bộ lọc & tìm kiếm */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Tìm theo tên hoặc email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: '8px 12px', flex: 1, minWidth: 220, borderRadius: 6, border: '1px solid #cbd5e1' }}
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e1' }}
        >
          <option value="">Tất cả vai trò</option>
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
          <option value="admin">Admin</option>
        </select>
        <button
          type="button"
          onClick={fetchUsers}
          style={{ padding: '8px 14px', borderRadius: 6, border: '1px solid #cbd5e1', cursor: 'pointer' }}
        >
          Làm mới
        </button>
      </div>

      {/* Bảng danh sách user */}
      {loading ? (
        <p>Đang tải danh sách...</p>
      ) : (
        <table width="100%" cellPadding="10" style={{ borderCollapse: 'collapse', border: '1px solid #e2e8f0' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', textAlign: 'left' }}>
              <th style={{ borderBottom: '1px solid #e2e8f0' }}>Họ tên</th>
              <th style={{ borderBottom: '1px solid #e2e8f0' }}>Email</th>
              <th style={{ borderBottom: '1px solid #e2e8f0' }}>Vai trò</th>
              <th style={{ borderBottom: '1px solid #e2e8f0' }}>Trạng thái</th>
              <th style={{ borderBottom: '1px solid #e2e8f0' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: 20 }}>
                  Không có người dùng nào.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td style={{ textTransform: 'uppercase', fontWeight: 600 }}>{user.role}</td>
                  <td>
                    <span
                      style={{
                        padding: '3px 8px',
                        borderRadius: 12,
                        fontSize: 12,
                        fontWeight: 600,
                        backgroundColor: user.isActive ? '#dcfce7' : '#fee2e2',
                        color: user.isActive ? '#166534' : '#991b1b',
                      }}
                    >
                      {user.isActive ? 'Đang hoạt động' : 'Đã khóa'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      disabled={busyId === user._id || user.role === 'admin'}
                      onClick={() => handleToggleLock(user)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 6,
                        border: 'none',
                        color: '#fff',
                        cursor: user.role === 'admin' ? 'not-allowed' : 'pointer',
                        opacity: user.role === 'admin' ? 0.5 : 1,
                        backgroundColor: user.isActive ? '#dc2626' : '#16a34a',
                      }}
                    >
                      {busyId === user._id
                        ? 'Đang xử lý...'
                        : user.isActive
                        ? 'Khóa tài khoản'
                        : 'Mở khóa'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}