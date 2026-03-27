# 随馨荟前端部署脚本 (简化版)

$SERVER = "49.235.100.179"

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  随馨荟前端部署脚本" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

Write-Host "`n[1/4] 检查本地文件..." -ForegroundColor Yellow
if (-not (Test-Path "index.html")) {
    Write-Host "错误: 找不到 index.html 文件!" -ForegroundColor Red
    exit 1
}
if (-not (Test-Path "image")) {
    Write-Host "错误: 找不到 image 目录!" -ForegroundColor Red
    exit 1
}
Write-Host "本地文件检查完成" -ForegroundColor Green

Write-Host "`n[2/4] 上传前端文件..." -ForegroundColor Yellow
scp index.html root@${SERVER}:/usr/share/nginx/html/
Write-Host "前端文件上传完成" -ForegroundColor Green

Write-Host "`n[3/4] 上传图片目录..." -ForegroundColor Yellow
scp -r image root@${SERVER}:/usr/share/nginx/html/
Write-Host "图片目录上传完成" -ForegroundColor Green

Write-Host "`n[4/4] 重启 Nginx..." -ForegroundColor Yellow
ssh root@${SERVER} "systemctl restart nginx"
Write-Host "Nginx重启完成" -ForegroundColor Green

Write-Host "`n=========================================" -ForegroundColor Green
Write-Host "  前端部署完成!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host "访问地址: http://${SERVER}/"
Write-Host "=========================================" -ForegroundColor Green

Read-Host "`n按回车键退出"
