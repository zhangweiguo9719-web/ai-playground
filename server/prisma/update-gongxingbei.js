import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // 更新工行杯数据
  const gongxingbei = await prisma.competition.update({
    where: { code: '23001' },
    data: {
      edition: '2026年（具体届数请查看官网）',
      category: '金融科技类',
      timeline: '一般流程：宣讲 → 校赛 → 省赛 → 国赛预赛（区域决赛） → 国赛决赛。具体时间请关注官网通知。',
      awardInfo: '2025年奖品参考：\n• 省级二等奖：小米眼部按摩仪（每人）\n• 省级一等奖：索尼头戴式耳机\n• 国赛预赛（区域决赛）：大概率获得国三（3000元现金）或国优秀奖\n• 2026年最新：只有进入国赛才有实习资格，奖品和名额都有变化，请仔细查阅官方公告',
      benefit: '• 国家级重点赛事，含金量高\n• 2026年之前：省级三等奖以上有奖品及工行实习机会\n• 2026年最新：只有进入国赛（省一）才有实习资格\n• 今年赛道增加到10个（去年仅2个），名额增多，机会更大\n• 从宣讲到决赛，工行一直很大方，奖品扎实',
      noticeUrl: 'https://www.icbc.com.cn',  // 需要替换为实际公告链接
      noticeTitle: '2026年"工行杯"全国大学生金融科技创新大赛通知',
      tips: '工行杯分为商业计划书和技术计划书类型。涉及到产品的，一定要有和工商银行旗下APP贴合的产品。没有投入实际使用也没关系，创新点有了，产品原型做出来，打动评委就好。\n\n提醒一下！评委老师都不是业余人员，而是工行银行的一些高层领导，他们很懂这些东西，所以我们一定要奔着赚钱的思维去做，而不是PPT大赛。\n\n以去年为例，一共两个赛道，每个赛道进入国赛预赛（区域决赛）就两个作品，即每个赛道的省一。今年赛道变为十个，名额应该比以往多了，机会很大！',
      difficulty: 4,
      recommendLevel: '强烈推荐'
    }
  })

  console.log('工行杯数据更新成功:', gongxingbei.name)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
