const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

exports.getCourses = async (req, res, next) => {
  try {
    const { search, category } = req.query;
    const query = {};
    if (search) query.title = { $regex: search, $options: 'i' };
    if (category && category !== 'All') query.category = category;

    const courses = await Course.find(query)
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    next(err);
  }
};

exports.getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate('teacher', 'name email');
    if (!course) return res.status(404).json({ message: 'Không tìm thấy khóa học' });

    const enrollments = await Enrollment.find({ course: course._id }).populate(
      'student',
      'name email'
    );
    res.json({ course, enrollments });
  } catch (err) {
    next(err);
  }
};

exports.createCourse = async (req, res, next) => {
  try {
    const course = await Course.create({
      ...req.body,
      teacher: req.user._id,
    });
    res.status(201).json(course);
  } catch (err) {
    next(err);
  }
};

exports.updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Không có quyền sửa khóa học này' });
    }
    const updated = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Không có quyền xóa khóa học này' });
    }
    await course.deleteOne();
    await Enrollment.deleteMany({ course: course._id });
    res.json({ message: 'Đã xóa khóa học' });
  } catch (err) {
    next(err);
  }
};

exports.addMaterial = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Không có quyền thêm tài liệu' });
    }
    course.materials.push(req.body);
    await course.save();
    res.status(201).json(course);
  } catch (err) {
    next(err);
  }
};

exports.enrollCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course || !course.isOpen) {
      return res.status(400).json({ message: 'Khóa học không mở ghi danh' });
    }
    const exists = await Enrollment.findOne({ student: req.user._id, course: course._id });
    if (exists) {
      return res.status(400).json({ message: 'Bạn đã ghi danh khóa học này' });
    }
    const enrollment = await Enrollment.create({ student: req.user._id, course: course._id });
    res.status(201).json(enrollment);
  } catch (err) {
    next(err);
  }
};

exports.getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id }).populate({
      path: 'course',
      populate: { path: 'teacher', select: 'name email' },
    });
    res.json(enrollments);
  } catch (err) {
    next(err);
  }
};

exports.updateProgress = async (req, res, next) => {
  try {
    const { materialId } = req.body;
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: req.params.id,
    }).populate('course');

    if (!enrollment) return res.status(404).json({ message: 'Chưa ghi danh khóa học' });

    if (materialId && !enrollment.completedMaterials.includes(materialId)) {
      enrollment.completedMaterials.push(materialId);
    }

    const total = enrollment.course.materials.length;
    enrollment.progress =
      total > 0 ? Math.min(100, Math.round((enrollment.completedMaterials.length / total) * 100)) : 100;

    await enrollment.save();
    res.json(enrollment);
  } catch (err) {
    next(err);
  }
};