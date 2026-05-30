import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

dotenv.config()

const prisma = new PrismaClient()

async function main() {
  const email = process.env.ADMIN_EMAIL || 'ZWG'
  const password = process.env.ADMIN_PASSWORD
  const name = process.env.ADMIN_NAME || '小玮'

  if (!password) {
    console.error('错误: 请设置 ADMIN_PASSWORD 环境变量')
    process.exit(1)
  }
  const name = '小玮'

  // 检查是否已存在
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    console.log('管理员账号已存在')
    return
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  const admin = await prisma.user.create({
    data: {
      email,
      name,
      password: hashedPassword,
      role: 'admin'
    }
  })

  console.log('管理员账号创建成功:')
  console.log('  邮箱:', admin.email)
  console.log('  名称:', admin.name)
  console.log('  角色:', admin.role)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
