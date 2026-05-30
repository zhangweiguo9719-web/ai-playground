import { Router } from 'express'
import { prisma } from '../index.js'

const router = Router()

// 获取所有用户
router.get('/', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true
      }
    })
    res.json({ status: 'success', data: users })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// 获取单个用户
router.get('/:id', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(req.params.id) },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        posts: true
      }
    })
    if (!user) {
      return res.status(404).json({ status: 'error', message: '用户不存在' })
    }
    res.json({ status: 'success', data: user })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// 创建用户
router.post('/', async (req, res) => {
  try {
    const { email, name, password } = req.body
    const user = await prisma.user.create({
      data: { email, name, password },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true
      }
    })
    res.status(201).json({ status: 'success', data: user })
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(400).json({ status: 'error', message: '邮箱已存在' })
    }
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// 更新用户
router.put('/:id', async (req, res) => {
  try {
    const { name, email } = req.body
    const user = await prisma.user.update({
      where: { id: parseInt(req.params.id) },
      data: { name, email },
      select: {
        id: true,
        email: true,
        name: true,
        updatedAt: true
      }
    })
    res.json({ status: 'success', data: user })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// 删除用户
router.delete('/:id', async (req, res) => {
  try {
    await prisma.user.delete({
      where: { id: parseInt(req.params.id) }
    })
    res.json({ status: 'success', message: '用户已删除' })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

export default router
