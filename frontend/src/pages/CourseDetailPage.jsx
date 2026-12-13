import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [matForm, setMatForm] = useState({ title: '', type: 'pdf', urlOrContent: '' });
  const [asmForm, setAsmForm] = useState({ title: '', description: '', dueDate: '' });
  const [subText, setSubText] = useState({});
  const [subFile, setSubFile] = useState({});
  const [gradeMap, setGradeMap] = useState({});

  const serverUrl = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

  const loadDetail = async () => {
    const [cRes, aRes] = await Promise.all([
      API.get(`/courses/${id}`),
      API.get(`/assignments/course/${id}`),
    ]);

    setCourse(cRes.data?.course ?? cRes.data ?? null);
    setEnrollments(
      Array.isArray(cRes.data?.enrollments) ? cRes.data.enrollments : []
    );
    setAssignments(
      Array.isArray(aRes.data)
        ? aRes.data
        : Array.isArray(aRes.data?.assignments)
          ? aRes.data.assignments
          : []
    );
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const addMaterial = async (e) => {
    e.preventDefault();
    await API.post(`/courses/${id}/materials`, matForm);
    setMatForm({ title: '', type: 'pdf', urlOrContent: '' });
    loadDetail();
  };

  const markDone = async (materialId) => {
    await API.post(`/courses/${id}/progress`, { materialId });
    alert('Đã cập nhật tiến độ!');
  };

  const createAssignment = async (e) => {
    e.preventDefault();
    await API.post('/assignments', { ...asmForm, courseId: id });
    setAsmForm({ title: '', description: '', dueDate: '' });
    loadDetail();
  };

  const submitAssignment = async (e, assignmentId) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('content', subText[assignmentId] || '');
    if (subFile[assignmentId]) fd.append('file', subFile[assignmentId]);
    await API.post(`/assignments/${assignmentId}/submit`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    alert('Đã nộp bài!');
    loadDetail();
  };

  const saveGrade = async (assignmentId, submissionId) => {
    const g = gradeMap[submissionId] || {};
    await API.put(`/assignments/${assignmentId}/grade`, {
      submissionId,
      grade: Number(g.grade),
      feedback: g.feedback || '',
    });
    alert('Đã chấm điểm!');
    loadDetail();
  };

  if (!course) return <div className="p-8 text-center">Đang tải...</div>;
  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';
  const safeEnrollments = Array.isArray(enrollments) ? enrollments : [];
  const safeAssignments = Array.isArray(assignments) ? assignments : [];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div className="bg-white p-6 rounded-2xl border">
        <h1 className="text-2xl font-bold">{course.title}</h1>
        <p className="text-slate-600 mt-1">{course.description}</p>
        <p className="text-xs text-slate-400 mt-2">
          GV: {course.teacher?.name} • {safeEnrollments.length} sinh viên
        </p>
      </div>

      {/* Tài liệu */}
      <div className="bg-white p-6 rounded-2xl border space-y-4">
        <h2 className="font-semibold text-lg">Tài liệu khóa học</h2>
        {(Array.isArray(course.materials) ? course.materials : []).map((m) => (
          <div key={m._id} className="p-3 border rounded-xl flex justify-between items-center gap-3">
            <div>
              <span className="text-xs uppercase font-bold text-indigo-600 mr-2">[{m.type}]</span>
              <span className="font-medium">{m.title}</span>
              <p className="text-sm text-slate-500">{m.urlOrContent}</p>
            </div>
            {user?.role === 'student' && (
              <button
                onClick={() => markDone(m._id)}
                className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg"
              >
                Đã học
              </button>
            )}
          </div>
        ))}

        {isTeacher && (
          <form onSubmit={addMaterial} className="grid sm:grid-cols-3 gap-2 pt-3 border-t">
            <input
              type="text"
              required
              placeholder="Tên tài liệu"
              className="border rounded-lg px-3 py-2 text-sm"
              value={matForm.title}
              onChange={(e) => setMatForm({ ...matForm, title: e.target.value })}
            />
            <select
              className="border rounded-lg px-3 py-2 text-sm"
              value={matForm.type}
              onChange={(e) => setMatForm({ ...matForm, type: e.target.value })}
            >
              <option value="pdf">PDF</option>
              <option value="video">Video</option>
              <option value="article">Bài đọc</option>
            </select>
            <div className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Link hoặc nội dung"
                className="border rounded-lg px-3 py-2 text-sm flex-1"
                value={matForm.urlOrContent}
                onChange={(e) => setMatForm({ ...matForm, urlOrContent: e.target.value })}
              />
              <button className="bg-indigo-600 text-white px-4 rounded-lg text-sm">Thêm</button>
            </div>
          </form>
        )}
      </div>

      {/* Bài tập */}
      <div className="bg-white p-6 rounded-2xl border space-y-5">
        <h2 className="font-semibold text-lg">Bài tập</h2>

        {isTeacher && (
          <form onSubmit={createAssignment} className="space-y-2 pb-4 border-b">
            <div className="grid sm:grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Tiêu đề bài tập"
                className="border rounded-lg px-3 py-2 text-sm"
                value={asmForm.title}
                onChange={(e) => setAsmForm({ ...asmForm, title: e.target.value })}
              />
              <input
                type="date"
                className="border rounded-lg px-3 py-2 text-sm"
                value={asmForm.dueDate}
                onChange={(e) => setAsmForm({ ...asmForm, dueDate: e.target.value })}
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Mô tả bài tập"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={asmForm.description}
              onChange={(e) => setAsmForm({ ...asmForm, description: e.target.value })}
            />
            <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm">
              Giao bài tập
            </button>
          </form>
        )}

        {safeAssignments.map((a) => {
          const submissions = Array.isArray(a.submissions) ? a.submissions : [];
          const mySub = submissions.find((s) => s.student?._id === user?._id);

          return (
            <div key={a._id} className="border rounded-xl p-4 space-y-3">
              <div>
                <h3 className="font-bold">{a.title}</h3>
                <p className="text-sm text-slate-600">{a.description}</p>
              </div>

              {user?.role === 'student' && (
                <form onSubmit={(e) => submitAssignment(e, a._id)} className="space-y-2 pt-2 border-t">
                  <textarea
                    required
                    rows={2}
                    placeholder="Nội dung nộp bài hoặc link..."
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={subText[a._id] ?? mySub?.content ?? ''}
                    onChange={(e) => setSubText({ ...subText, [a._id]: e.target.value })}
                  />
                  <div className="flex justify-between items-center gap-2">
                    <input
                      type="file"
                      className="text-xs"
                      onChange={(e) => setSubFile({ ...subFile, [a._id]: e.target.files[0] })}
                    />
                    <button className="bg-emerald-600 text-white px-4 py-1.5 rounded-lg text-sm">
                      {mySub ? 'Cập nhật nộp bài' : 'Nộp bài'}
                    </button>
                  </div>
                  {mySub && (
                    <div className="text-xs bg-slate-50 p-2.5 rounded-lg">
                      Đã nộp • Điểm: <strong>{mySub.grade ?? 'Chưa chấm'}</strong>
                      {mySub.feedback && ` • Nhận xét: ${mySub.feedback}`}
                    </div>
                  )}
                </form>
              )}

              {isTeacher && (
                <div className="pt-2 border-t space-y-2">
                  {submissions.map((s) => (
                    <div
                      key={s._id}
                      className="bg-slate-50 p-3 rounded-lg text-sm flex flex-col sm:flex-row justify-between gap-2"
                    >
                      <div>
                        <p className="font-medium">{s.student?.name}</p>
                        <p className="text-slate-600">{s.content}</p>
                        {s.fileUrl && (
                          <a
                            href={`${serverUrl}${s.fileUrl}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-indigo-600 underline"
                          >
                            Xem file đính kèm
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          max="10"
                          step="0.5"
                          placeholder="Điểm"
                          className="w-20 border rounded px-2 py-1 text-sm bg-white"
                          defaultValue={s.grade ?? ''}
                          onChange={(e) =>
                            setGradeMap({
                              ...gradeMap,
                              [s._id]: { ...gradeMap[s._id], grade: e.target.value },
                            })
                          }
                        />
                        <input
                          type="text"
                          placeholder="Nhận xét"
                          className="w-36 border rounded px-2 py-1 text-sm bg-white"
                          defaultValue={s.feedback ?? ''}
                          onChange={(e) =>
                            setGradeMap({
                              ...gradeMap,
                              [s._id]: { ...gradeMap[s._id], feedback: e.target.value },
                            })
                          }
                        />
                        <button
                          onClick={() => saveGrade(a._id, s._id)}
                          className="bg-indigo-600 text-white px-3 py-1 rounded text-xs"
                        >
                          Chấm
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}