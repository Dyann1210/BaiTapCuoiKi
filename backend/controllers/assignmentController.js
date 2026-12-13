const Assignment = require('../models/Assignment');
const Course = require('../models/Course');

exports.createAssignment = async (req, res, next) => {
  try {
    const { courseId, title, description, dueDate } = req.body;
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    }

    const teacherId = course.teacher?._id
      ? course.teacher._id.toString()
      : course.teacher?.toString();

    if (teacherId !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Không có quyền giao bài tập' });
    }

    const assignment = await Assignment.create({
      course: courseId,
      title,
      description,
      dueDate,
    });
    res.status(201).json(assignment);
  } catch (err) {
    next(err);
  }
};

exports.getAssignmentsByCourse = async (req, res, next) => {
  try {
    const list = await Assignment.find({ course: req.params.courseId })
      .populate('submissions.student', 'name email')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    next(err);
  }
};

exports.submitAssignment = async (req, res, next) => {
  try {
    const { content } = req.body;
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Không tìm thấy bài tập' });
    }

    const fileUrl = req.file ? `/uploads/${req.file.filename}` : '';
    const idx = assignment.submissions.findIndex(
      (s) => s.student.toString() === req.user._id.toString()
    );

    if (idx > -1) {
      assignment.submissions[idx].content = content;
      if (fileUrl) assignment.submissions[idx].fileUrl = fileUrl;
      assignment.submissions[idx].submittedAt = new Date();
    } else {
      assignment.submissions.push({
        student: req.user._id,
        content,
        fileUrl,
      });
    }

    await assignment.save();
    res.status(201).json(assignment);
  } catch (err) {
    next(err);
  }
};

exports.gradeSubmission = async (req, res, next) => {
  try {
    const { submissionId, grade, feedback } = req.body;
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Không tìm thấy bài tập' });
    }

    const sub = assignment.submissions.id(submissionId);
    if (!sub) {
      return res.status(404).json({ message: 'Không tìm thấy bài nộp' });
    }

    sub.grade = grade;
    sub.feedback = feedback || '';
    await assignment.save();
    res.json(assignment);
  } catch (err) {
    next(err);
  }
};