const router = require('express').Router();
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  addMaterial,
  enrollCourse,
  getMyEnrollments,
  updateProgress,
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getCourses);
router.get('/my-enrollments', protect, authorize('student'), getMyEnrollments);
router.get('/:id', protect, getCourseById);

router.post('/', protect, authorize('teacher', 'admin'), createCourse);
router.put('/:id', protect, authorize('teacher', 'admin'), updateCourse);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteCourse);
router.post('/:id/materials', protect, authorize('teacher', 'admin'), addMaterial);

router.post('/:id/enroll', protect, authorize('student'), enrollCourse);
router.post('/:id/progress', protect, authorize('student'), updateProgress);

module.exports = router;