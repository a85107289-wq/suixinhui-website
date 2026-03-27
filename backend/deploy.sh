#!/bin/bash

echo "========================================="
echo "  随馨荟后端部署脚本"
echo "========================================="

SERVER="49.235.100.179"
USER="root"
REMOTE_DIR="/root/suixinhui-backend"
LOCAL_DIR="./backend"

echo "[1/5] 检查本地文件..."
if [ ! -d "$LOCAL_DIR" ]; then
    echo "错误: 找不到 backend 目录!"
    exit 1
fi

echo "[2/5] 创建远程目录..."
ssh $USER@$SERVER "mkdir -p $REMOTE_DIR"

echo "[3/5] 上传文件..."
scp -r $LOCAL_DIR/* $USER@$SERVER:$REMOTE_DIR/

echo "[4/5] 安装依赖..."
ssh $USER@$SERVER "cd $REMOTE_DIR && npm install"

echo "[5/5] 启动服务..."
ssh $USER@$SERVER << 'ENDSSH'
cd /root/suixinhui-backend

# 检查是否安装了PM2
if ! command -v pm2 &> /dev/null; then
    echo "安装 PM2..."
    npm install -g pm2
fi

# 停止旧服务(如果存在)
pm2 stop suixinhui 2>/dev/null
pm2 delete suixinhui 2>/dev/null

# 启动新服务
pm2 start server.js --name suixinhui

# 设置开机自启
pm2 startup
pm2 save

echo "服务状态:"
pm2 status
ENDSSH

echo ""
echo "========================================="
echo "  部署完成!"
echo "========================================="
echo "后端API: http://$SERVER:3000"
echo "管理后台: http://$SERVER:3000/admin.html"
echo "默认账号: admin / admin123"
echo "========================================="
