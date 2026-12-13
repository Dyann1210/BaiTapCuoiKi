import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [newCourse, setNewCourse] = useState({ title: '', category: 'MERN Stack', description: '' });

  const loadData = async () => {
    const res = await API.get('/courses', { params: { search } });
    setCourses(Array.isArray(res.data) ? res.data : Array.isArray(res.data?.courses) ? res.data.courses : []);

    if (user?.role === 'student') {
      const enr = await API.get('/courses/my-enrollments');
      setEnrollments(Array.isArray(enr.data) ? enr.data : Array.isArray(enr.data?.enrollments) ? enr.data.enrollments : []);
    }
    if (user?.role === 'admin') {
      const usr = await API.get('/admin/users');
      setUsers(Array.isArray(usr.data) ? usr.data : Array.isArray(usr.data?.users) ? usr.data.users : []);
    }
  };

  useEffect(() => {
    if (user) loadData();
  }, [user, search]);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    await API.post('/courses', newCourse);
    setNewCourse({ title: '', category: 'MERN Stack', description: '' });
    loadData();
  };

  const handleEnroll = async (courseId) => {
    await API.post(`/courses/${courseId}/enroll`);
    loadData();
  };

  const handleDelete = async (courseId) => {
    await API.delete(`/courses/${courseId}`);
    loadData();
  };

  const handleToggleUser = async (userId) => {
    await API.patch(`/admin/users/${userId}/toggle-status`);
    loadData();
  };

  const safeEnrollments = Array.isArray(enrollments) ? enrollments : [];
  const safeCourses = Array.isArray(courses) ? courses : [];
  const safeUsers = Array.isArray(users) ? users : [];
  const enrolledIds = new Set(safeEnrollments.map((e) => e.course?._id));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Xin chào, {user?.name}</h1>
        <input
          type="text"
          placeholder="Tìm khóa học..."
          className="border rounded-lg px-3.5 py-2 bg-white w-full sm:w-72"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {(user?.role === 'teacher' || user?.role === 'admin') && (
        <form onSubmit={handleCreateCourse} className="bg-white p-6 rounded-2xl border space-y-3">
          <h2 className="font-semibold text-lg">Tạo khóa học mới</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Tên khóa học"
              className="border rounded-lg px-3 py-2"
              value={newCourse.title}
              onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
            />
            <input
              type="text"
              required
              placeholder="Danh mục"
              className="border rounded-lg px-3 py-2"
              value={newCourse.category}
              onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Mô tả khóa học"
            className="w-full border rounded-lg px-3 py-2"
            value={newCourse.description}
            onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
          />
          <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
            + Tạo khóa học
          </button>
        </form>
      )}

      {user?.role === 'student' && safeEnrollments.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border space-y-3">
          <h2 className="font-semibold text-lg">Tiến trình học tập</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {safeEnrollments.map((item) => (
              <div key={item._id} className="border rounded-xl p-4">
                <div className="flex justify-between mb-2">
                  <Link to={`/courses/${item.course?._id}`} className="font-semibold text-indigo-600">
                    {item.course?.title}
                  </Link>
                  <span className="font-bold text-emerald-600">{item.progress}%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full" style={{ width: `${item.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {safeCourses.map((course) => {
          const canManage = course.teacher?._id === user?._id || user?.role === 'admin';
          const isEnrolled = enrolledIds.has(course._id);

          return (
            <div key={course._id} className="bg-white p-5 rounded-2xl border flex flex-col justify-between">
              <div>
                <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full">
                  {course.category}
                </span>
                <h3 className="font-bold text-lg mt-2">{course.title}</h3>
                <p className="text-sm text-slate-600 mt-1">{course.description}</p>
                <p className="text-xs text-slate-400 mt-3">GV: {course.teacher?.name}</p>
              </div>
              <div className="mt-4 pt-3 border-t flex items-center justify-between">
                <Link to={`/courses/${course._id}`} className="text-sm text-indigo-600 font-medium">
                  Chi tiết →
                </Link>
                {user?.role === 'student' && !isEnrolled && (
                  <button
                    onClick={() => handleEnroll(course._id)}
                    className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg"
                  >
                    Ghi danh
                  </button>
                )}
                {isEnrolled && (
                  <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
                    Đã ghi danh
                  </span>
                )}
                {canManage && (
                  <button
                    onClick={() => handleDelete(course._id)}
                    className="text-xs bg-rose-50 text-rose-600 px-2.5 py-1.5 rounded-lg"
                  >
                    Xóa
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {user?.role === 'admin' && (
        <div className="bg-white p-6 rounded-2xl border">
          <h2 className="font-semibold text-lg mb-3">Quản lý người dùng</h2>
          <table className="w-full text-sm text-left">
            <thead className="border-b text-slate-500">
              <tr>
                <th className="py-2">Tên</th>
                <th className="py-2">Email</th>
                <th className="py-2">Vai trò</th>
                <th className="py-2">Trạng thái</th>
                <th className="py-2">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {safeUsers.map((u) => (
                <tr key={u._id}>
                  <td className="py-2">{u.name}</td>
                  <td className="py-2">{u.email}</td>
                  <td className="py-2 uppercase text-xs">{u.role}</td>
                  <td className="py-2">{u.isActive ? 'Hoạt động' : 'Đã khóa'}</td>
                  <td className="py-2">
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => handleToggleUser(u._id)}
                        className="text-xs bg-slate-100 px-2.5 py-1 rounded"
                      >
                        {u.isActive ? 'Khóa' : 'Mở khóa'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}