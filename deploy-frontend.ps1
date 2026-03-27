# 随馨荟前端部署脚本 (PowerShell)

$SERVER = "49.235.100.179"
$USER = "root"
$FRONTEND_FILE = "index.html"
$IMAGE_DIR = "image"

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  随馨荟前端部署脚本" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# 检查文件是否存在
Write-Host "`n[1/4] 检查本地文件..." -ForegroundColor Yellow
if (-not (Test-Path $FRONTEND_FILE)) {
    Write-Host "错误: 找不到 index.html 文件!" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $IMAGE_DIR)) {
    Write-Host "错误: 找不到 image 目录!" -ForegroundColor Red
    exit 1
}

# 上传前端文件
Write-Host "`n[2/4] 上传前端文件..." -ForegroundColor Yellow
scp "$FRONTEND_FILE" "${USER}@${SERVER}:/usr/share/nginx/html/"

# 上传图片目录
Write-Host "`n[3/4] 上传图片目录..." -ForegroundColor Yellow
scp -r "$IMAGE_DIR" "${USER}@${SERVER}:/usr/share/nginx/html/"

# 重启 Nginx
Write-Host "`n[4/4] 重启 Nginx..." -ForegroundColor Yellow
ssh "$USER@$SERVER" "systemctl restart nginx"

Write-Host "`n=========================================" -ForegroundColor Green
Write-Host "  前端部署完成!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host "访问地址: http://${SERVER}/"
Write-Host "=========================================" -ForegroundColor Green

pause
