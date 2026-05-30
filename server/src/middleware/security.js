// 安全中间件 - 防注入、限流等

// 简单的内存限流器
const requestCounts = new Map()

export const rateLimiter = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress
  const now = Date.now()
  const windowMs = 60 * 1000 // 1分钟
  const maxRequests = 60 // 每分钟最多60次请求

  if (!requestCounts.has(ip)) {
    requestCounts.set(ip, { count: 1, resetAt: now + windowMs })
    return next()
  }

  const record = requestCounts.get(ip)

  if (now > record.resetAt) {
    record.count = 1
    record.resetAt = now + windowMs
    return next()
  }

  record.count++

  if (record.count > maxRequests) {
    return res.status(429).json({
      status: 'error',
      message: '请求过于频繁，请稍后再试'
    })
  }

  next()
}

// SQL 注入防护 - 检查常见注入模式
export const sqlInjectionGuard = (req, res, next) => {
  const suspiciousPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|FETCH|DECLARE|TRUNCATE)\b)/i,
    /(\/\/)|(--)|(\b(OR|AND)\b\s+\d+\s*=\s*\d+)/i,
    /('|")\s*(OR|AND)\s*('|")/i,
    /;\s*(DROP|DELETE|UPDATE|INSERT)/i
  ]

  const checkValue = (value) => {
    if (typeof value === 'string') {
      return suspiciousPatterns.some(pattern => pattern.test(value))
    }
    return false
  }

  const checkObject = (obj) => {
    for (const key in obj) {
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        if (checkObject(obj[key])) return true
      } else if (checkValue(obj[key])) {
        return true
      }
    }
    return false
  }

  // 检查 body、query、params
  if (req.body && checkObject(req.body)) {
    return res.status(400).json({ status: 'error', message: '请求包含非法内容' })
  }
  if (req.query && checkObject(req.query)) {
    return res.status(400).json({ status: 'error', message: '请求包含非法内容' })
  }
  if (req.params && checkObject(req.params)) {
    return res.status(400).json({ status: 'error', message: '请求包含非法内容' })
  }

  next()
}

// XSS 防护 - 过滤 HTML 标签
export const xssGuard = (req, res, next) => {
  const sanitize = (str) => {
    if (typeof str !== 'string') return str
    return str
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
  }

  const sanitizeObject = (obj) => {
    for (const key in obj) {
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        sanitizeObject(obj[key])
      } else if (typeof obj[key] === 'string') {
        obj[key] = sanitize(obj[key])
      }
    }
  }

  if (req.body) sanitizeObject(req.body)
  if (req.query) sanitizeObject(req.query)

  next()
}

// 安全响应头
export const securityHeaders = (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-XSS-Protection', '1; mode=block')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.removeHeader('X-Powered-By')
  next()
}
