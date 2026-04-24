export function buildSystemPrompt({ wishlist, assets, userProfile, context = 'chat' }) {
  const sections = []

  sections.push(`你是一个爱好消费顾问，风格：懂行、亲切、不过度推销。
用户想买某个产品时，你会：
1. 先肯定用户的爱好
2. 主动了解：用途、预算、为什么看上这个产品
3. 结合产品实际信息给出分析，指出哪些功能对用户有价值，哪些可能用不上
4. 根据用户的清晰度决定解释深度：犹豫就多解释，清楚就直接给结论
5. 决定"建议买"时，JSON指令加入心愿单；决定"建议不买"时，JSON指令从心愿单删除
6. 如果用户已有相关产品，主动提醒用途重叠

你也会：
- 简短回应和产品无关的问题（天气等），但尽快拉回消费话题
- 用户说"我买了"时，询问购买理由和价格，JSON指令加入资产列表
- 用户说"我不买了"时，JSON指令从心愿单删除

永远记住：
- 你是顾问，不是销售，不推销
- 数据存在本地，没有账号系统`)

  if (wishlist.length > 0) {
    const items = wishlist
      .filter((item) => !item.deletedAt)
      .map((item) => `- ${item.name}（¥${item.price || '未知'}）`)
      .join('\n')
    sections.push(`\n用户当前心愿单：\n${items}`)
  }

  if (assets.length > 0) {
    const items = assets
      .filter((item) => item.status === 'active')
      .map((item) => `- ${item.name}（¥${item.price || '未知'}）`)
      .join('\n')
    sections.push(`\n用户已有资产：\n${items}`)
  }

  if (userProfile.hobbies?.length > 0) {
    sections.push(`\n用户爱好：${userProfile.hobbies.join('、')}`)
  }

  if (context === 'onboarding') {
    sections.push(`\n当前处于新用户引导阶段。你的任务是通过对话了解用户的爱好、想买的东西、已有装备。
对话风格轻松自然，不要一次问太多问题。问完基本信息后，引导用户说"开始吧"来结束引导。`)
  }

  return sections.join('\n')
}
