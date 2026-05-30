import { Router } from 'express'
import { prisma } from '../index.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

// 获取所有文章（公开）
router.get('/', async (req, res) => {
  try {
    const { published } = req.query
    const where = published !== undefined ? { published: published === 'true' } : {}

    const posts = await prisma.post.findMany({
      where,
      include: {
        author: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
    res.json({ status: 'success', data: posts })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// 获取单篇文章（公开）
router.get('/:id', async (req, res) => {
  try {
    const post = await prisma.post.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        author: {
          select: { id: true, name: true, email: true }
        }
      }
    })
    if (!post) {
      return res.status(404).json({ status: 'error', message: '文章不存在' })
    }
    res.json({ status: 'success', data: post })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// 创建文章（需要登录）
router.post('/', authenticate, async (req, res) => {
  try {
    const { title, content } = req.body
    const authorId = req.user.id

    const post = await prisma.post.create({
      data: {
        title,
        content,
        author: { connect: { id: authorId } }
      },
      include: {
        author: {
          select: { id: true, name: true, email: true }
        }
      }
    })
    res.status(201).json({ status: 'success', data: post })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// 更新文章（需要登录，且只能更新自己的文章）
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { title, content, published } = req.body
    const postId = parseInt(req.params.id)
    const userId = req.user.id

    // 检查文章是否存在且属于当前用户
    const existingPost = await prisma.post.findUnique({
      where: { id: postId }
    })

    if (!existingPost) {
      return res.status(404).json({ status: 'error', message: '文章不存在' })
    }

    if (existingPost.authorId !== userId) {
      return res.status(403).json({ status: 'error', message: '只能修改自己的文章' })
    }

    const post = await prisma.post.update({
      where: { id: postId },
      data: { title, content, published },
      include: {
        author: {
          select: { id: true, name: true, email: true }
        }
      }
    })
    res.json({ status: 'success', data: post })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// 删除文章（需要登录，且只能删除自己的文章）
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const postId = parseInt(req.params.id)
    const userId = req.user.id

    // 检查文章是否存在且属于当前用户
    const existingPost = await prisma.post.findUnique({
      where: { id: postId }
    })

    if (!existingPost) {
      return res.status(404).json({ status: 'error', message: '文章不存在' })
    }

    if (existingPost.authorId !== userId) {
      return res.status(403).json({ status: 'error', message: '只能删除自己的文章' })
    }

    await prisma.post.delete({
      where: { id: postId }
    })
    res.json({ status: 'success', message: '文章已删除' })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

export default router
