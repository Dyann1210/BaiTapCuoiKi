const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendOtpEmail = async (toEmail, otp) => {
  await transporter.sendMail({
    from: `"Online Classroom" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Mã xác nhận đặt lại mật khẩu',
    html: `
      <div style="font-family: sans-serif; line-height: 1.5;">
        <h3>Yêu cầu đặt lại mật khẩu</h3>
        <p>Mã OTP của bạn là: <strong style="font-size: 20px; letter-spacing: 3px;">${otp}</strong></p>
        <p>Mã có hiệu lực trong <b>10 phút</b>. Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
      </div>
    `,
  });
};

module.exports = { sendOtpEmail };