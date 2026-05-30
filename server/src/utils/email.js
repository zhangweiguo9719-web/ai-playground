import nodemailer from 'nodemailer'

// 配置邮件发送器
// 你需要配置自己的邮箱 SMTP 信息
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'your-email@gmail.com',
    pass: process.env.SMTP_PASS || 'your-app-password'
  }
})

// 存储验证码（内存存储，生产环境建议用 Redis）
const verificationCodes = new Map()

// 生成 6 位验证码
function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// 发送验证码
export async function sendVerificationCode(email) {
  const code = generateCode()

  // 存储验证码，5 分钟过期
  verificationCodes.set(email, {
    code,
    expiresAt: Date.now() + 5 * 60 * 1000
  })

  // 发送邮件
  const mailOptions = {
    from: process.env.SMTP_USER || 'your-email@gmail.com',
    to: email,
    subject: '【我的项目】邮箱验证码',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #3498db;">邮箱验证码</h2>
        <p>您好！您正在注册【我的项目】账号。</p>
        <p>您的验证码是：</p>
        <div style="background: #f8f9fa; padding: 20px; text-align: center; margin: 20px 0;">
          <span style="font-size: 32px; font-weight: bold; color: #2c3e50; letter-spacing: 8px;">${code}</span>
        </div>
        <p style="color: #e74c3c;">验证码 5 分钟内有效，请勿泄露给他人。</p>
        <p>如非本人操作，请忽略此邮件。</p>
      </div>
    `
  }

  try {
    await transporter.sendMail(mailOptions)
    console.log(`验证码已发送到 ${email}: ${code}`)
    return { success: true, message: '验证码已发送到您的邮箱' }
  } catch (error) {
    console.error('发送邮件失败:', error)
    // 如果邮件发送失败，仍然返回成功（开发模式）
    // 生产环境应该返回失败
    console.log(`[开发模式] 验证码: ${code}`)
    return { success: true, message: '验证码已发送（开发模式）', code }
  }
}

// 验证验证码
export function verifyCode(email, code) {
  const stored = verificationCodes.get(email)

  if (!stored) {
    return { valid: false, message: '请先获取验证码' }
  }

  if (Date.now() > stored.expiresAt) {
    verificationCodes.delete(email)
    return { valid: false, message: '验证码已过期，请重新获取' }
  }

  if (stored.code !== code) {
    return { valid: false, message: '验证码错误' }
  }

  // 验证成功，删除验证码
  verificationCodes.delete(email)
  return { valid: true, message: '验证码正确' }
}
