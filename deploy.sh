#!/bin/bash

# 部署脚本 - 在服务器上执行
set -e

PROJECT_DIR="/var/www/my-project"
REPO_URL="your_git_repo_url"  # 替换为你的 Git 仓库地址

echo "=========================================="
echo "      项目部署脚本"
echo "=========================================="

# 1. 安装系统依赖
echo "[1/7] 安装系统依赖..."
apt update
apt install -y curl git

# 2. 安装 Node.js (如果没有)
if ! command -v node &> /dev/null; then
    echo "[2/7] 安装 Node.js..."
    curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
    nvm install 18
else
    echo "[2/7] Node.js 已安装: $(node -v)"
fi

# 3. 安装 PM2
if ! command -v pm2 &> /dev/null; then
    echo "[3/7] 安装 PM2..."
    npm install -g pm2
else
    echo "[3/7] PM2 已安装"
fi

# 4. 创建项目目录
echo "[4/7] 创建项目目录..."
mkdir -p $PROJECT_DIR

# 5. 克隆或更新代码
if [ -d "$PROJECT_DIR/.git" ]; then
    echo "[5/7] 更新代码..."
    cd $PROJECT_DIR
    git pull
else
    echo "[5/7] 克隆代码..."
    git clone $REPO_URL $PROJECT_DIR
    cd $PROJECT_DIR
fi

# 6. 安装依赖并构建
echo "[6/7] 安装依赖并构建..."
# 后端
cd server
npm install
npx prisma generate
cd ..

# 前端
cd client
npm install
npm run build
cd ..

# 7. 启动服务
echo "[7/7] 启动服务..."
cd server

# 停止旧进程
pm2 delete my-project-api 2>/dev/null || true

# 启动新进程
pm2 start src/index.js --name my-project-api

# 保存 PM2 进程列表
pm2 save

# 设置开机自启
pm2 startup

echo ""
echo "=========================================="
echo "      部署完成！"
echo "=========================================="
echo ""
echo "API 服务运行在: http://localhost:3000"
echo "前端访问地址: http://your_domain.com"
echo ""
echo "常用命令："
echo "  pm2 status          # 查看进程状态"
echo "  pm2 logs            # 查看日志"
echo "  pm2 restart all     # 重启服务"
echo ""
