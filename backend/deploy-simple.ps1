# 随馨荟后端部署脚本 (简化版)

$SERVER = "49.235.100.179"

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  随馨荟后端部署脚本" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

Write-Host "`n[1/5] 检查本地文件..." -ForegroundColor Yellow
if (-not (Test-Path "backend")) {
    Write-Host "错误: 找不到 backend 目录!" -ForegroundColor Red
    exit 1
}
Write-Host "本地文件检查完成" -ForegroundColor Green

Write-Host "`n[2/5] 创建远程目录..." -ForegroundColor Yellow
ssh root@${SERVER} "mkdir -p /root/backend"
Write-Host "远程目录创建完成" -ForegroundColor Green

Write-Host "`n[3/5] 上传文件..." -ForegroundColor Yellow
scp -r backend/* root@${SERVER}:/root/backend/
Write-Host "文件上传完成" -ForegroundColor Green

Write-Host "`n[4/5] 安装依赖..." -ForegroundColor Yellow
ssh root@${SERVER} "cd /root/backend && npm install"
Write-Host "依赖安装完成" -ForegroundColor Green

Write-Host "`n[5/5] 启动服务..." -ForegroundColor Yellow
Write-Host "启动PM2服务..." -ForegroundColor Cyan

# 使用SSH执行多行命令
$commands = @'
cd /root/backend

# 检查PM2
if [ ! -f "$(which pm2)" ]; then
    echo "正在安装PM2..."
    npm install -g pm2
fi

# 停止旧服务
pm2 stop suixinhui 2>/dev/null
pm2 delete suixinhui 2>/dev/null

# 启动新服务
pm2 start server.js --name suixinhui

# 设置开机自启
pm2 startup 2>/dev/null
pm2 save

echo ""
echo "服务状态:"
pm2 status
'@

$commands | ssh root@${SERVER} "bash -s"

Write-Host "`n=========================================" -ForegroundColor Green
Write-Host "  部署完成!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host "后端API: http://${SERVER}:3000"
Write-Host "管理后台: http://${SERVER}:3000/admin.html"
Write-Host "默认账号: admin / admin123"
Write-Host "=========================================" -ForegroundColor Green

Read-Host "`n按回车键退出"
