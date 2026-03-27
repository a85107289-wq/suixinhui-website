# 随馨荟后端部署脚本 (PowerShell)

$SERVER = "49.235.100.179"
$USER = "root"
$REMOTE_DIR = "/root/backend"
$LOCAL_DIR = "./backend"

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  随馨荟后端部署脚本" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

Write-Host "`n[1/5] 检查本地文件..." -ForegroundColor Yellow
if (-not (Test-Path $LOCAL_DIR)) {
    Write-Host "错误: 找不到 backend 目录!" -ForegroundColor Red
    exit 1
}

Write-Host "`n[2/5] 创建远程目录..." -ForegroundColor Yellow
ssh "$USER@$SERVER" "mkdir -p $REMOTE_DIR"

Write-Host "`n[3/5] 上传文件..." -ForegroundColor Yellow
scp -r "$LOCAL_DIR/*" "${USER}@${SERVER}:$REMOTE_DIR/"

Write-Host "`n[4/5] 安装依赖..." -ForegroundColor Yellow
ssh "$USER@$SERVER" "cd $REMOTE_DIR && npm install"

Write-Host "`n[5/5] 启动服务..." -ForegroundColor Yellow
$startupScript = @"
cd /root/backend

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
"@

ssh "$USER@$SERVER" "$startupScript"

Write-Host "`n=========================================" -ForegroundColor Green
Write-Host "  部署完成!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host "后端API: http://${SERVER}:3000"
Write-Host "管理后台: http://${SERVER}:3000/admin.html"
Write-Host "默认账号: admin / admin123"
Write-Host "=========================================" -ForegroundColor Green

pause
