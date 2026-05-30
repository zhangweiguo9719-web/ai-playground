import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from '../index.js'
import { generateCaptcha, verifyCaptcha } from '../utils/captcha.js'

const router = Router()
const JWT_SECRET = process.env.JWT_SECRET || 'my-project-secret-key-2024'

// 密码强度验证
function validatePasswordStrength(password) {
  const errors = []
  if (password.length < 8) errors.push('密码长度至少8位')
  if (!/[a-z]/.test(password)) errors.push('密码需包含小写字母')
  if (!/[A-Z]/.test(password)) errors.push('密码需包含大写字母')
  if (!/[0-9]/.test(password)) errors.push('密码需包含数字')
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) errors.push('密码需包含特殊符号')
  return { valid: errors.length === 0, errors }
}

// 获取验证码
router.get('/captcha', (req, res) => {
  const captcha = generateCaptcha()
  res.json({ status: 'success', data: captcha })
})

// 注册
router.post('/register', async (req, res) => {
  try {
    const { email, name, password, captchaId, captchaAnswer } = req.body

    if (!email || !password) {
      return res.status(400).json({ status: 'error', message: '邮箱和密码不能为空' })
    }

    if (!captchaId || !captchaAnswer) {
      return res.status(400).json({ status: 'error', message: '请完成人机验证' })
    }

    const captchaResult = verifyCaptcha(captchaId, captchaAnswer)
    if (!captchaResult.valid) {
      return res.status(400).json({ status: 'error', message: captchaResult.message })
    }

    const passwordValidation = validatePasswordStrength(password)
    if (!passwordValidation.valid) {
      return res.status(400).json({ status: 'error', message: '密码强度不足', errors: passwordValidation.errors })
    }

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return res.status(400).json({ status: 'error', message: '该邮箱已被注册' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
      data: { email, name: name || email.split('@')[0], password: hashedPassword, role: 'user' },
      select: { id: true, email: true, name: true, role: true, createdAt: true }
    })

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' })
    res.status(201).json({ status: 'success', message: '注册成功', data: { user, token } })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// 登录
router.post('/login', async (req, res) => {
  try {
    const { email, password, captchaId, captchaAnswer } = req.body

    if (!email || !password) {
      return res.status(400).json({ status: 'error', message: '邮箱和密码不能为空' })
    }

    if (!captchaId || !captchaAnswer) {
      return res.status(400).json({ status: 'error', message: '请完成人机验证' })
    }

    const captchaResult = verifyCaptcha(captchaId, captchaAnswer)
    if (!captchaResult.valid) {
      return res.status(400).json({ status: 'error', message: captchaResult.message })
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return res.status(401).json({ status: 'error', message: '邮箱或密码错误' })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      return res.status(401).json({ status: 'error', message: '邮箱或密码错误' })
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' })

    res.json({
      status: 'success',
      message: '登录成功',
      data: { user: { id: user.id, email: user.email, name: user.name, role: user.role }, token }
    })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// 获取当前用户
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ status: 'error', message: '未登录' })
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, JWT_SECRET)

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, name: true, role: true, createdAt: true }
    })

    if (!user) {
      return res.status(404).json({ status: 'error', message: '用户不存在' })
    }

    res.json({ status: 'success', data: user })
  } catch (err) {
    res.status(401).json({ status: 'error', message: 'Token 无效' })
  }
})

export default router
