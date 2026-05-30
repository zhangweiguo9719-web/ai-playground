# 我的全栈项目

基于 Vue 3 + Express + MySQL 的全栈 Web 应用。

## 技术栈

- **前端**: Vue 3 + Vite + Vue Router + Pinia
- **后端**: Node.js + Express + Prisma ORM
- **数据库**: MySQL
- **部署**: Nginx + PM2

## 项目结构

```
├── client/              # 前端项目
│   ├── src/
│   │   ├── views/       # 页面组件
│   │   ├── components/  # 公共组件
│   │   ├── router/      # 路由配置
│   │   └── assets/      # 静态资源
│   ├── index.html
│   └── package.json
├── server/              # 后端项目
│   ├── src/
│   │   ├── routes/      # 路由
│   │   ├── controllers/ # 控制器
│   │   └── index.js     # 入口文件
│   ├── prisma/          # 数据库模型
│   └── package.json
├── nginx.conf           # Nginx 配置
├── deploy.sh            # 部署脚本
└── README.md
```

## 本地开发

### 前端

```bash
cd client
npm install
npm run dev
```

访问 http://localhost:5173

### 后端

```bash
cd server
npm install
cp .env.example .env  # 配置数据库连接
npm run db:push       # 同步数据库
npm run dev
```

API 地址: http://localhost:3000

## 部署

1. 配置服务器环境
2. 修改 `deploy.sh` 中的配置
3. 执行部署脚本

```bash
chmod +x deploy.sh
./deploy.sh
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/health | 健康检查 |
| GET | /api/users | 获取用户列表 |
| POST | /api/users | 创建用户 |
| GET | /api/posts | 获取文章列表 |
| POST | /api/posts | 创建文章 |

## 环境变量

在 `server/.env` 中配置：

```env
DATABASE_URL="mysql://user:password@localhost:3306/my_project"
PORT=3000
```

## License

MIT
