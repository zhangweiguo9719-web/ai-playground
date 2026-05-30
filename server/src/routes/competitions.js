import { Router } from 'express'
import { prisma } from '../index.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

// 获取所有竞赛（支持搜索和筛选）
router.get('/', async (req, res) => {
  try {
    const { search, level, department, page = 1, limit = 20 } = req.query

    const where = {}

    // 搜索 - 按名称或编号
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { code: { contains: search } }
      ]
    }

    // 筛选 - 按等级
    if (level) {
      where.level = level
    }

    // 筛选 - 按学院
    if (department) {
      where.department = { contains: department }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit)

    const [competitions, total] = await Promise.all([
      prisma.competition.findMany({
        where,
        orderBy: [
          { level: 'asc' },
          { code: 'asc' }
        ],
        skip,
        take: parseInt(limit)
      }),
      prisma.competition.count({ where })
    ])

    res.json({
      status: 'success',
      data: {
        competitions,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// 获取单个竞赛详情
router.get('/:id', async (req, res) => {
  try {
    const competition = await prisma.competition.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        favorites: {
          select: { userId: true }
        }
      }
    })

    if (!competition) {
      return res.status(404).json({ status: 'error', message: '竞赛不存在' })
    }

    res.json({ status: 'success', data: competition })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// 收藏/取消收藏竞赛
router.post('/:id/favorite', authenticate, async (req, res) => {
  try {
    const competitionId = parseInt(req.params.id)
    const userId = req.user.id

    const existing = await prisma.favorite.findUnique({
      where: { userId_competitionId: { userId, competitionId } }
    })

    if (existing) {
      // 取消收藏
      await prisma.favorite.delete({ where: { id: existing.id } })
      res.json({ status: 'success', message: '已取消收藏', data: { favorited: false } })
    } else {
      // 添加收藏
      await prisma.favorite.create({ data: { userId, competitionId } })
      res.json({ status: 'success', message: '已收藏', data: { favorited: true } })
    }
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

// 获取用户的收藏列表
router.get('/user/favorites', authenticate, async (req, res) => {
  try {
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user.id },
      include: { competition: true },
      orderBy: { createdAt: 'desc' }
    })

    res.json({ status: 'success', data: favorites.map(f => f.competition) })
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message })
  }
})

export default router
