@echo off
chcp 65001 >nul
echo ========================================
echo   随馨荟一键部署脚本
echo ========================================
echo.

set SERVER=49.235.100.179
set PASSWORD=Schnee579692#@

echo [1/7] 上传后端文件...
pscp -pw %PASSWORD% -r backend root@%SERVER%:/root/
if errorlevel 1 goto error

echo [2/7] 安装后端依赖...
plink -pw %PASSWORD% root@%SERVER% "cd /root/backend && npm install"
if errorlevel 1 goto error

echo [3/7] 安装PM2...
plink -pw %PASSWORD% root@%SERVER% "npm install -g pm2"
if errorlevel 1 goto error

echo [4/7] 启动后端服务...
plink -pw %PASSWORD% root@%SERVER% "pm2 stop suixinhui 2>/dev/null; pm2 delete suixinhui 2>/dev/null; pm2 start server.js --name suixinhui"
if errorlevel 1 goto error

echo [5/7] 上传前端文件...
pscp -pw %PASSWORD% index.html root@%SERVER%:/usr/share/nginx/html/
if errorlevel 1 goto error

echo [6/7] 上传图片文件...
pscp -pw %PASSWORD% -r image root@%SERVER%:/usr/share/nginx/html/
if errorlevel 1 goto error

echo [7/7] 配置并重启Nginx...
plink -pw %PASSWORD% root@%SERVER% "cat > /etc/nginx/conf.d/suixinhui.conf << 'NGINXEOF'
server {
    listen 80;
    server_name 49.235.100.179;
    location / {
        root /usr/share/nginx/html;
        index index.html;
    }
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
    }
    location /admin.html {
        proxy_pass http://localhost:3000/admin.html;
    }
}
NGINXEOF
"

plink -pw %PASSWORD% root@%SERVER% "nginx -t && systemctl restart nginx"
if errorlevel 1 goto error

echo.
echo ========================================
echo   部署完成！
echo ========================================
echo.
echo 访问地址：
echo   - 前端页面: http://%SERVER%/
echo   - 管理后台: http://%SERVER%/admin.html
echo.
echo 管理后台账号：
echo   - 用户名: admin
echo   - 密码: admin123
echo ========================================
echo.
pause
exit /b 0

:error
echo.
echo ========================================
echo   部署失败！
echo ========================================
echo.
echo 请检查：
echo   1. 是否已安装 PuTTY (pscp, plink命令)
echo   2. 服务器密码是否正确
echo   3. 网络连接是否正常
echo ========================================
echo.
pause
exit /b 1
