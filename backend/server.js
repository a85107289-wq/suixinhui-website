const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'suixinhui-secret-key-2024';

// 数据库初始化
const db = new Database('./suixinhui.db');

// 创建表
db.exec(`
  CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    age TEXT NOT NULL,
    phone TEXT NOT NULL,
    interest TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    details TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// 初始化管理员账户 (默认: admin/admin123)
const initAdmin = () => {
  const admin = db.prepare('SELECT * FROM admin WHERE username = ?').get('admin');
  if (!admin) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.prepare('INSERT INTO admin (username, password) VALUES (?, ?)').run('admin', hashedPassword);
    console.log('管理员账户已创建: admin / admin123');
  }
};
initAdmin();

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 静态文件服务
app.use(express.static('public'));

// 日志记录中间件
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// 验证 JWT token
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) {
    return res.status(401).json({ error: '未提供token' });
  }
  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'token无效' });
    }
    req.user = decoded;
    next();
  });
};

// API路由

// 提交报名
app.post('/api/register', (req, res) => {
  const { name, age, phone, interest } = req.body;

  if (!name || !age || !phone || !interest) {
    return res.status(400).json({ error: '请填写完整信息' });
  }

  try {
    const stmt = db.prepare('INSERT INTO registrations (name, age, phone, interest) VALUES (?, ?, ?, ?)');
    const result = stmt.run(name, age, phone, interest);

    // 记录日志
    db.prepare('INSERT INTO logs (action, details) VALUES (?, ?)').run('新报名', `${name} - ${phone}`);

    res.json({
      success: true,
      message: '报名成功',
      id: result.lastInsertRowid
    });
  } catch (error) {
    console.error('报名失败:', error);
    res.status(500).json({ error: '报名失败,请稍后重试' });
  }
});

// 管理员登录
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }

  try {
    const admin = db.prepare('SELECT * FROM admin WHERE username = ?').get(username);
    if (!admin) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const isValid = bcrypt.compareSync(password, admin.password);
    if (!isValid) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const token = jwt.sign({ id: admin.id, username: admin.username }, SECRET_KEY, { expiresIn: '24h' });

    res.json({
      success: true,
      token,
      user: { id: admin.id, username: admin.username }
    });
  } catch (error) {
    console.error('登录失败:', error);
    res.status(500).json({ error: '登录失败' });
  }
});

// 获取所有报名记录 (需要认证)
app.get('/api/registrations', verifyToken, (req, res) => {
  try {
    const registrations = db.prepare('SELECT * FROM registrations ORDER BY created_at DESC').all();
    res.json({ success: true, data: registrations });
  } catch (error) {
    console.error('获取数据失败:', error);
    res.status(500).json({ error: '获取数据失败' });
  }
});

// 删除报名记录 (需要认证)
app.delete('/api/registrations/:id', verifyToken, (req, res) => {
  try {
    const stmt = db.prepare('DELETE FROM registrations WHERE id = ?');
    const result = stmt.run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: '记录不存在' });
    }

    // 记录日志
    db.prepare('INSERT INTO logs (action, details) VALUES (?, ?)').run('删除记录', `ID: ${req.params.id}`);

    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('删除失败:', error);
    res.status(500).json({ error: '删除失败' });
  }
});

// 导出数据 (需要认证)
app.get('/api/export', verifyToken, (req, res) => {
  try {
    const registrations = db.prepare('SELECT * FROM registrations ORDER BY created_at DESC').all();
    res.json({ success: true, data: registrations });
  } catch (error) {
    console.error('导出失败:', error);
    res.status(500).json({ error: '导出失败' });
  }
});

// 获取统计信息 (需要认证)
app.get('/api/stats', verifyToken, (req, res) => {
  try {
    const total = db.prepare('SELECT COUNT(*) as count FROM registrations').get().count;
    const today = db.prepare("SELECT COUNT(*) as count FROM registrations WHERE DATE(created_at) = DATE('now')").get().count;
    const interests = db.prepare('SELECT interest, COUNT(*) as count FROM registrations GROUP BY interest ORDER BY count DESC').all();

    res.json({
      success: true,
      data: {
        total,
        today,
        interests
      }
    });
  } catch (error) {
    console.error('获取统计失败:', error);
    res.status(500).json({ error: '获取统计失败' });
  }
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ error: '接口不存在' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`  随馨荟后端服务已启动`);
  console.log(`  端口: ${PORT}`);
  console.log(`  环境: ${process.env.NODE_ENV || 'development'}`);
  console.log(`  数据库: SQLite`);
  console.log(`\n  访问地址:`);
  console.log(`  - API: http://localhost:${PORT}`);
  console.log(`  - 管理后台: http://localhost:${PORT}/admin.html`);
  console.log(`\n  默认管理员: admin / admin123`);
  console.log(`========================================\n`);
});
