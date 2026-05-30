import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // 更新主要比赛的截止时间
  const updates = [
    // 工行杯 - 2026年5-9月报名
    { code: '23001', deadline: '2026-09-30' },

    // 互联网+ / 创新大赛 - 一般4-6月校赛
    { code: '21001', deadline: '2026-06-30' },

    // 挑战杯科技作品 - 一般3-5月
    { code: '21002', deadline: '2026-05-31' },

    // 挑战杯创业计划 - 一般4-6月
    { code: '21003', deadline: '2026-06-15' },

    // ACM-ICPC - 一般9-10月报名
    { code: '21004', deadline: '2026-10-15' },

    // 数学建模 - 一般5-6月报名
    { code: '21005', deadline: '2026-06-20' },

    // 电子设计竞赛 - 一般5-7月
    { code: '21006', deadline: '2026-07-15' },

    // 蓝桥杯 - 一般9-11月报名
    { code: '21032a', deadline: '2026-11-30' },
    { code: '21032b', deadline: '2026-11-30' },
    { code: '21032c', deadline: '2026-11-30' },

    // 智能汽车竞赛 - 一般3-5月
    { code: '21011', deadline: '2026-05-15' },

    // 机械创新设计 - 一般4-6月
    { code: '21008', deadline: '2026-06-30' },

    // 结构设计竞赛 - 一般5-7月
    { code: '21009', deadline: '2026-07-10' },

    // 广告艺术大赛 - 一般3-5月
    { code: '21010', deadline: '2026-05-20' },

    // 计算机设计大赛 - 一般3-5月
    { code: '21023', deadline: '2026-05-25' },

    // 市场调查分析大赛 - 一般3-5月
    { code: '21024', deadline: '2026-05-10' },

    // 英语竞赛 - 一般4-5月
    { code: '21084', deadline: '2026-05-05' },

    // 电子商务三创赛 - 一般3-5月
    { code: '21013', deadline: '2026-05-30' },

    // 机器人竞赛 - 一般4-6月
    { code: '21019', deadline: '2026-06-10' },

    // 西门子杯 - 一般5-7月
    { code: '21020', deadline: '2026-07-20' },

    // 华为ICT大赛 - 一般9-11月
    { code: '21051', deadline: '2026-11-15' },

    // 研究生数学建模 - 一般5-7月
    { code: '21059', deadline: '2026-07-25' },

    // 研究生电子设计 - 一般4-6月
    { code: '21055', deadline: '2026-06-25' },
  ]

  for (const update of updates) {
    try {
      await prisma.competition.update({
        where: { code: update.code },
        data: { deadline: update.deadline }
      })
      console.log(`✓ ${update.code} 截止时间: ${update.deadline}`)
    } catch (err) {
      console.error(`✗ ${update.code}: ${err.message}`)
    }
  }

  console.log('\n截止时间更新完成！')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
