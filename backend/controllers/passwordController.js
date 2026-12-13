const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { sendOtpEmail } = require('../utils/sendEmail');

// POST /api/auth/forgot-password - Gửi mã OTP 6 số qua email
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Vui lòng nhập email' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ message: 'Email không tồn tại trong hệ thống' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Tài khoản đã bị khóa, không thể đặt lại mật khẩu' });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

    user.resetPasswordOtp = hashedOtp;
    user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 phút
    await user.save();

    await sendOtpEmail(user.email, otp);

    return res.status(200).json({ message: 'Đã gửi mã OTP về email của bạn' });
  } catch (error) {
    console.error('forgotPassword error:', error);
    return res.status(500).json({ message: 'Lỗi gửi email OTP' });
  }
};

// POST /api/auth/reset-password - Xác thực OTP và đổi mật khẩu mới
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ email, mã OTP và mật khẩu mới' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !user.resetPasswordOtp || !user.resetPasswordExpires) {
      return res.status(400).json({ message: 'Yêu cầu đặt lại mật khẩu không hợp lệ' });
    }

    if (user.resetPasswordExpires < new Date()) {
      return res.status(400).json({ message: 'Mã OTP đã hết hạn' });
    }

    const hashedOtp = crypto.createHash('sha256').update(otp.trim()).digest('hex');
    if (hashedOtp !== user.resetPasswordOtp) {
      return res.status(400).json({ message: 'Mã OTP không chính xác' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetPasswordOtp = null;
    user.resetPasswordExpires = null;
    await user.save();

    return res.status(200).json({ message: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập lại.' });
  } catch (error) {
    console.error('resetPassword error:', error);
    return res.status(500).json({ message: 'Lỗi đặt lại mật khẩu' });
  }
};

module.exports = { forgotPassword, resetPassword };