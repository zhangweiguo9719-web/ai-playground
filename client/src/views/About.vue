<template>
  <div class="about">
    <h1>关于本项目</h1>
    <div class="content">
      <p>这是一个基于 Vue 3 + Express + MySQL 的全栈 Web 应用。</p>

      <h2>技术栈</h2>
      <ul>
        <li><strong>前端：</strong>Vue 3 + Vite + Vue Router + Pinia</li>
        <li><strong>后端：</strong>Node.js + Express</li>
        <li><strong>数据库：</strong>MySQL + Prisma ORM</li>
        <li><strong>部署：</strong>Nginx + PM2</li>
      </ul>

      <h2>项目结构</h2>
      <pre>
project/
├── client/          # 前端项目
│   ├── src/
│   │   ├── views/       # 页面组件
│   │   ├── components/  # 公共组件
│   │   ├── router/      # 路由配置
│   │   └── assets/      # 静态资源
│   └── package.json
├── server/          # 后端项目
│   ├── src/
│   │   ├── routes/      # 路由
│   │   ├── controllers/ # 控制器
│   │   └── middleware/  # 中间件
│   ├── prisma/          # 数据库模型
│   └── package.json
└── deploy.sh        # 部署脚本
      </pre>
    </div>
  </div>
</template>

<style scoped>
.about {
  max-width: 800px;
  margin: 0 auto;
}

.content {
  text-align: left;
}

h2 {
  margin-top: 2rem;
  color: #2c3e50;
}

ul {
  list-style: none;
  padding: 0;
}

li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
}

pre {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 4px;
  overflow-x: auto;
}
</style>
