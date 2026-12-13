const User = require('../models/User');

// GET /api/admin/users - Lấy danh sách tất cả người dùng
const getAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    const filter = {};

    if (role && ['student', 'teacher', 'admin'].includes(role)) {
      filter.role = role;
    }

    if (search && search.trim() !== '') {
      const keyword = search.trim();
      filter.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { email: { $regex: keyword, $options: 'i' } },
      ];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    return res.status(200).json({ users });
  } catch (error) {
    console.error('getAllUsers error:', error);
    return res.status(500).json({ message: 'Lỗi server khi lấy danh sách người dùng' });
  }
};

// PATCH /api/admin/users/:id/toggle-status & /toggle-lock - Khóa hoặc mở khóa tài khoản
const toggleUserLock = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user._id.toString() === id) {
      return res.status(400).json({ message: 'Bạn không thể tự khóa tài khoản của chính mình' });
    }

    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }

    user.isActive = !user.isActive;
    await user.save();

    return res.status(200).json({
      message: user.isActive
        ? `Đã mở khóa tài khoản ${user.email}`
        : `Đã khóa tài khoản ${user.email}`,
      user,
    });
  } catch (error) {
    console.error('toggleUserLock error:', error);
    return res.status(500).json({ message: 'Lỗi server khi cập nhật trạng thái tài khoản' });
  }
};

module.exports = { getAllUsers, toggleUserLock };