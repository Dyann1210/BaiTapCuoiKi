const express = require('express');
const router = express.Router();
const { getAllUsers, toggleUserLock } = require('../controllers/adminController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

router.use(verifyToken, isAdmin);

router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserLock);
router.patch('/users/:id/toggle-lock', toggleUserLock);

module.exports = router;