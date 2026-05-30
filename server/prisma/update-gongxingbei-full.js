import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const data = {
    edition: '第十七届（2026年）',
    category: '十大参赛方向：\n1. 科技金融\n2. 绿色金融\n3. 普惠金融\n4. 养老金融\n5. 数字金融\n6. 金融安全服务\n7. 特色金融服务\n8. 财富管理服务\n9. 青年群体服务\n10. 开放创新服务',
    timeline: '时间安排：\n• 大赛启动：2026年5月\n• 宣讲、报名及作品提交：2026年5-9月\n• 省赛阶段：2026年10月\n• 全国半决赛：2026年11月\n• 全国总决赛：2026年12月\n\n（详细赛程以官方公众号推文为准）',
    awardInfo: '奖项设置：\n\n🏆 奖金奖励：\n• 全国特等奖：2万元/每组\n• 全国一等奖：1万元/每组\n• 全国二等奖：5千元/每组\n• 全国三等奖：3千元/每组\n• 国赛其他奖项（优秀奖、入围奖）不设奖金\n\n💼 工行实习：\n• 进入全国半决赛、总决赛的优秀作品主创团队成员，工行将提供行内实习机会',
    benefit: '大赛亮点：\n• 中国工商银行主办，国家级重点赛事\n• 主题："数智银行、创见未来"\n• 涵盖科技金融、绿色金融、普惠金融、养老金融、数字金融重点领域\n• 为大学生搭建兼具社会意义与实践价值的金融科技创新平台\n• 深化产教融合与新技术应用\n• 获奖选手可获得工行实习机会\n• 今年赛道增至10个，名额增多机会更大',
    noticeUrl: 'https://www.gonghangbei.com/index/Lists/index.html?id=1',
    noticeTitle: '第十七届"工行杯"全国大学生金融科技创新大赛',
    tips: '小玮贴士：\n\n1. 【赛道选择】今年10个赛道，涵盖科技金融、绿色金融、普惠金融等方向，选择最契合你团队的赛道\n\n2. 【参赛形式】个人或团队（不超过3人）均可，需指定团队长\n\n3. 【报名方式】\n• PC端：登录官网 www.gonghangbei.com 注册报名\n• 移动端：关注微信公众号"工行杯大学生金融科技创新大赛"\n\n4. 【作品要求】\n• 涉及产品的，一定要有和工商银行旗下APP贴合的产品\n• 创新点有了，产品原型做出来，打动评委就好\n• 没有投入实际使用也没关系\n\n5. 【评委视角】评委老师是工行高层领导，很懂业务，要奔着赚钱的思维去做，而不是PPT大赛\n\n6. 【时间充裕】5-9月都可以报名和提交作品，好好打磨项目\n\n7. 【奖金丰厚】特等奖2万、一等奖1万，还有工行实习机会，值得认真准备！',
    difficulty: 3,
    recommendLevel: '强烈推荐'
  }

  const competition = await prisma.competition.update({
    where: { code: '23001' },
    data
  })

  console.log('工行杯数据更新成功:', competition.name)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
