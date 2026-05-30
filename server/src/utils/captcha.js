// 人机验证工具 - 数学题验证码

// 存储验证码（内存存储，5分钟过期）
const captchaStore = new Map()

// 生成数学题
export function generateCaptcha() {
  const id = Math.random().toString(36).substring(2, 15)

  // 随机生成两个数和运算符
  const num1 = Math.floor(Math.random() * 20) + 1
  const num2 = Math.floor(Math.random() * 20) + 1
  const operators = ['+', '-', '×']
  const operator = operators[Math.floor(Math.random() * operators.length)]

  let answer
  let question

  switch (operator) {
    case '+':
      answer = num1 + num2
      question = `${num1} + ${num2} = ?`
      break
    case '-':
      // 确保结果为正数
      if (num1 < num2) {
        answer = num2 - num1
        question = `${num2} - ${num1} = ?`
      } else {
        answer = num1 - num2
        question = `${num1} - ${num2} = ?`
      }
      break
    case '×':
      // 用较小的数相乘
      const a = Math.floor(Math.random() * 10) + 1
      const b = Math.floor(Math.random() * 10) + 1
      answer = a * b
      question = `${a} × ${b} = ?`
      break
  }

  // 存储答案，5分钟过期
  captchaStore.set(id, {
    answer: answer.toString(),
    expiresAt: Date.now() + 5 * 60 * 1000
  })

  return { id, question }
}

// 验证答案
export function verifyCaptcha(id, answer) {
  const stored = captchaStore.get(id)

  if (!stored) {
    return { valid: false, message: '验证码已过期，请刷新' }
  }

  if (Date.now() > stored.expiresAt) {
    captchaStore.delete(id)
    return { valid: false, message: '验证码已过期，请刷新' }
  }

  if (stored.answer !== answer.toString().trim()) {
    return { valid: false, message: '验证码错误' }
  }

  // 验证成功，删除验证码
  captchaStore.delete(id)
  return { valid: true, message: '验证通过' }
}
