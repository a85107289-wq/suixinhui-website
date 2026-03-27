# 随馨荟后端部署指南

## 📦 安装依赖

```bash
cd backend
npm install
```

## 🚀 启动服务

### 开发模式
```bash
npm run dev
```

### 生产模式
```bash
npm start
```

服务启动后:
- API地址: http://localhost:3000
- 管理后台: http://localhost:3000/admin.html
- 默认账号: admin / admin123

## 🔧 部署到腾讯云服务器

### 1. 上传后端代码

在本地PowerShell执行:
```powershell
# 进入backend目录
cd D:\Project\随馨荟\backend

# 上传整个backend文件夹到服务器
scp -r backend/ root@49.235.100.179:/root/
```

### 2. 在服务器上安装依赖

登录服务器后执行:
```bash
cd /root/backend
npm install
```

### 3. 使用PM2保持服务运行

```bash
# 安装PM2
npm install -g pm2

# 启动服务
pm2 start server.js --name suixinhui

# 查看状态
pm2 status

# 查看日志
pm2 logs suixinhui

# 设置开机自启
pm2 startup
pm2 save
```

### 4. 配置Nginx反向代理

编辑Nginx配置:
```bash
vim /etc/nginx/conf.d/suixinhui.conf
```

添加以下配置:
```nginx
server {
    listen 80;
    server_name 49.235.100.179;

    # 前端页面
    location / {
        root /usr/share/nginx/html;
        index index.html;
    }

    # 后端API
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # 管理后台
    location /admin.html {
        proxy_pass http://localhost:3000/admin.html;
    }
}
```

重启Nginx:
```bash
nginx -t
systemctl restart nginx
```

### 5. 修改前端表单提交地址

编辑 `/usr/share/nginx/html/index.html` 的 `submitForm` 函数:

```javascript
async function submitForm() {
    const name = document.querySelector('input[placeholder="请输入您的姓名"]').value;
    const age = document.querySelector('input[placeholder="如：65岁王阿姨"]').value;
    const phone = document.querySelector('input[placeholder="请输入您的手机号码"]').value;
    const options = document.querySelectorAll('.form-option');
    let selectedOption = '';
    options.forEach(opt => {
        if (opt.classList.contains('active')) {
            selectedOption = opt.textContent;
        }
    });

    if (!name || !age || !phone) {
        alert('请填写完整信息');
        return;
    }

    if (!selectedOption) {
        alert('请选择您感兴趣的场景');
        return;
    }

    try {
        const response = await fetch('http://49.235.100.179/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, age, phone, interest: selectedOption })
        });

        const data = await response.json();

        if (data.success) {
            alert('报名成功！\n\n' + name + '，我们的小助手将尽快联系您！');

            // 清空表单
            document.querySelectorAll('input').forEach(input => input.value = '');
            options.forEach(opt => opt.classList.remove('active'));
        } else {
            alert('报名失败：' + data.error);
        }
    } catch (error) {
        alert('网络错误，请稍后重试');
    }
}
```

## 📊 数据库说明

使用SQLite数据库,数据库文件: `suixinhui.db`

### 数据表结构

#### registrations (报名表)
- id: 主键
- name: 姓名
- age: 年龄/称呼
- phone: 电话
- interest: 感兴趣的场景
- created_at: 创建时间

#### admin (管理员表)
- id: 主键
- username: 用户名
- password: 密码(加密)
- created_at: 创建时间

#### logs (日志表)
- id: 主键
- action: 操作类型
- details: 详情
- created_at: 创建时间

## 🔐 安全建议

1. 修改默认管理员密码
2. 启用HTTPS
3. 配置防火墙规则
4. 定期备份数据库

## 📝 备份数据库

```bash
# 备份
cp /root/backend/suixinhui.db /root/backend/suixinhui.db.backup.$(date +%Y%m%d)

# 恢复
cp /root/backend/suixinhui.db.backup.20240101 /root/backend/suixinhui.db
```

## 🛠️ 常用命令

```bash
# 重启服务
pm2 restart suixinhui

# 停止服务
pm2 stop suixinhui

# 查看日志
pm2 logs suixinhui

# 查看实时日志
pm2 logs suixinhui --lines 100

# 查看数据库内容
sqlite3 /root/backend/suixinhui.db
.tables
SELECT * FROM registrations;
```
