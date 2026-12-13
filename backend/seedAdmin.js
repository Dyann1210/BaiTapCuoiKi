require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const ADMIN_EMAIL = 'pphantruong1234@gmail.com'; // Đổi email nếu muốn
const ADMIN_NAME = 'Phan Minh Trường';
const ADMIN_PASSWORD = '121004';

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

    const adminUser = await User.findOneAndUpdate(
      { email: ADMIN_EMAIL.toLowerCase().trim() },
      {
        $set: {
          name: ADMIN_NAME,
          email: ADMIN_EMAIL.toLowerCase().trim(),
          password: hashedPassword,
          role: 'admin',
          isActive: true,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    console.log('Đã tạo/cập nhật tài khoản Admin thành công:');
    console.log({
      id: adminUser._id,
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.role,
      isActive: adminUser.isActive,
    });

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Lỗi tạo tài khoản Admin:', error);
    process.exit(1);
  }
};

seedAdmin();