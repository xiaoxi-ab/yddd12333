# 系统部署指南

## 1. 系统架构

本系统由以下几个部分组成：
- **RPA爬虫**：爬取影刀社区数据
- **数据库**：存储社区帖子数据
- **后端API服务**：提供数据查询和AI分析接口
- **前端页面**：数据看板和交互界面
- **AI分析**：集成影刀AI Power功能

## 2. 部署环境准备

### 2.1 服务器要求
- **操作系统**：Linux (Ubuntu 20.04 LTS 或更高版本)
- **CPU**：至少 2 核
- **内存**：至少 4GB
- **存储空间**：至少 20GB
- **网络**：公网IP地址，开放 80、443 端口

### 2.2 软件依赖
- **Node.js**：v14.0 或更高版本
- **npm**：v6.0 或更高版本
- **SQLite**：v3.35 或更高版本
- **Python**：v3.8 或更高版本（用于RPA爬虫）

## 3. 部署步骤

### 3.1 后端API服务部署

1. **上传代码**：
   ```bash
   scp -r backend/ user@server_ip:/path/to/project/
   ```

2. **安装依赖**：
   ```bash
   cd /path/to/project/backend
   npm install
   ```

3. **配置环境变量**：
   创建 `.env` 文件，添加以下内容：
   ```
   PORT=3000
   DB_PATH=../data/community_data.db
   ```

4. **启动服务**：
   ```bash
   # 使用 PM2 管理进程
   npm install -g pm2
   pm2 start app.js --name community-api
   pm2 save
   pm2 startup
   ```

### 3.2 前端页面部署

1. **上传代码**：
   ```bash
   scp -r frontend/ user@server_ip:/path/to/project/
   ```

2. **配置API地址**：
   修改 `frontend/index.html` 中的 API_BASE_URL：
   ```javascript
   const API_BASE_URL = 'http://your-domain.com:3000';
   ```

3. **部署到静态网站服务器**：
   - 使用 Nginx 或 Apache 作为静态网站服务器
   - 配置示例（Nginx）：
     ```nginx
     server {
         listen 80;
         server_name your-domain.com;
         
         root /path/to/project/frontend;
         index index.html;
         
         location / {
             try_files $uri $uri/ =404;
         }
     }
     ```

### 3.3 数据库部署

1. **创建数据目录**：
   ```bash
   mkdir -p /path/to/project/data
   ```

2. **初始化数据库**：
   ```bash
   cd /path/to/project/backend
   node -e "
   const sqlite3 = require('sqlite3').verbose();
   const db = new sqlite3.Database('../data/community_data.db');
   db.serialize(() => {
       db.run('CREATE TABLE IF NOT EXISTS posts (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, content TEXT, author TEXT, publish_time DATETIME, views INTEGER DEFAULT 0, sentiment TEXT, category TEXT, keywords TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)');
       db.run('CREATE TABLE IF NOT EXISTS analysis_results (id INTEGER PRIMARY KEY AUTOINCREMENT, analysis_type TEXT NOT NULL, analysis_data TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)');
       console.log('数据库初始化完成');
   });
   db.close();
   "
   ```

### 3.4 RPA爬虫部署

1. **安装Python依赖**：
   ```bash
   pip install sqlite3
   ```

2. **配置爬虫**：
   修改 `backend/rpa_crawler.py` 中的数据库路径：
   ```python
   db_path = os.path.join('..', 'data', 'community_data.db')
   ```

3. **设置定时任务**：
   ```bash
   crontab -e
   ```
   添加以下内容（每小时执行一次）：
   ```
   0 * * * * cd /path/to/project/backend && python rpa_crawler.py
   ```

## 4. 公网访问配置

### 4.1 域名配置
1. **购买域名**：从域名注册商处购买域名
2. **DNS解析**：将域名解析到服务器的公网IP地址

### 4.2 HTTPS配置
1. **安装SSL证书**：使用 Let's Encrypt 免费证书
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

2. **Nginx配置**：
   ```nginx
   server {
       listen 443 ssl;
       server_name your-domain.com;
       
       ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
       ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
       
       root /path/to/project/frontend;
       index index.html;
       
       location / {
           try_files $uri $uri/ =404;
       }
       
       location /api/ {
           proxy_pass http://localhost:3000/api/;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

## 5. 系统维护和监控

### 5.1 日志管理
- **API日志**：
  ```bash
  pm2 logs community-api
  ```

- **Nginx日志**：
  ```bash
  tail -f /var/log/nginx/access.log
  tail -f /var/log/nginx/error.log
  ```

### 5.2 数据库备份
- **定期备份**：
  ```bash
  crontab -e
  ```
  添加以下内容（每天备份一次）：
  ```
  0 0 * * * cp /path/to/project/data/community_data.db /path/to/backup/community_data_$(date +\%Y\%m\%d).db
  ```

### 5.3 系统监控
- **使用 Prometheus + Grafana** 监控系统状态
- **使用 Uptime Robot** 监控网站可用性

## 6. 故障排查

### 6.1 常见问题

1. **API服务无法启动**：
   - 检查端口是否被占用：`lsof -i :3000`
   - 检查依赖是否安装：`npm list`
   - 检查数据库连接：确保 SQLite 已安装

2. **前端页面无法访问**：
   - 检查 Nginx 配置：`nginx -t`
   - 检查防火墙设置：`ufw status`
   - 检查 DNS 解析：`nslookup your-domain.com`

3. **RPA爬虫无法运行**：
   - 检查 Python 版本：`python --version`
   - 检查数据库权限：确保爬虫有写入权限
   - 检查网络连接：确保服务器可以访问影刀社区

### 6.2 解决方案

- **API服务问题**：重启服务 `pm2 restart community-api`
- **前端页面问题**：重启 Nginx `systemctl restart nginx`
- **数据库问题**：检查数据库文件权限 `chmod 666 /path/to/project/data/community_data.db`

## 7. 系统升级

### 7.1 代码更新
1. **上传新代码**：
   ```bash
   scp -r backend/ user@server_ip:/path/to/project/
   scp -r frontend/ user@server_ip:/path/to/project/
   ```

2. **重启服务**：
   ```bash
   pm2 restart community-api
   systemctl restart nginx
   ```

### 7.2 数据库迁移
- 如果数据库结构有变更，需要手动执行迁移脚本

## 8. 安全建议

1. **API认证**：实现 API 密钥认证，防止未授权访问
2. **数据加密**：敏感数据加密存储
3. **输入验证**：防止 SQL 注入和 XSS 攻击
4. **访问控制**：限制 API 访问频率，防止滥用
5. **定期更新**：及时更新依赖包，修复安全漏洞

## 9. 总结

本部署指南提供了将系统部署到公网的详细步骤，包括后端API服务、前端页面、数据库和RPA爬虫的部署。通过遵循这些步骤，您可以将系统成功部署到公网，实现数据的实时爬取、存储、分析和展示。

如果在部署过程中遇到问题，请参考故障排查部分的解决方案，或联系技术支持。
