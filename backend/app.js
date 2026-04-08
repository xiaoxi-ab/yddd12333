const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = 3000;

// 数据库连接
const dbPath = path.join(__dirname, '..', 'data', 'community_data.db');
let db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('数据库连接失败:', err.message);
  } else {
    console.log('数据库连接成功');
  }
});

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 获取帖子列表
app.get('/api/posts', (req, res) => {
  const { page = 1, limit = 10, sentiment, category } = req.query;
  const offset = (page - 1) * limit;
  
  let query = 'SELECT * FROM posts';
  let params = [];
  let whereClause = [];
  
  if (sentiment) {
    whereClause.push('sentiment = ?');
    params.push(sentiment);
  }
  
  if (category) {
    whereClause.push('category = ?');
    params.push(category);
  }
  
  if (whereClause.length > 0) {
    query += ' WHERE ' + whereClause.join(' AND ');
  }
  
  query += ' ORDER BY publish_time DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));
  
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ success: false, message: '查询失败' });
    } else {
      // 获取总数
      let countQuery = 'SELECT COUNT(*) as total FROM posts';
      let countParams = [];
      if (whereClause.length > 0) {
        countQuery += ' WHERE ' + whereClause.join(' AND ');
        countParams = params.slice(0, params.length - 2);
      }
      
      db.get(countQuery, countParams, (err, count) => {
        if (err) {
          res.status(500).json({ success: false, message: '查询失败' });
        } else {
          res.json({
            success: true,
            data: {
              posts: rows,
              total: count.total,
              page: parseInt(page),
              limit: parseInt(limit)
            },
            message: '成功'
          });
        }
      });
    }
  });
});

// 获取单个帖子详情
app.get('/api/posts/:id', (req, res) => {
  const { id } = req.params;
  
  db.get('SELECT * FROM posts WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ success: false, message: '查询失败' });
    } else if (!row) {
      res.status(404).json({ success: false, message: '帖子不存在' });
    } else {
      res.json({ success: true, data: row, message: '成功' });
    }
  });
});

// 获取统计数据
app.get('/api/stats', (req, res) => {
  const queries = [
    'SELECT COUNT(*) as total_posts FROM posts',
    'SELECT COUNT(DISTINCT author) as unique_authors FROM posts',
    'SELECT SUM(views) as total_views FROM posts',
    'SELECT AVG(views) as avg_views FROM posts'
  ];
  
  const results = {};
  let completed = 0;
  
  queries.forEach((query, index) => {
    db.get(query, [], (err, row) => {
      if (err) {
        console.error('查询失败:', err);
      } else {
        switch (index) {
          case 0:
            results.total_posts = row.total_posts;
            break;
          case 1:
            results.unique_authors = row.unique_authors;
            break;
          case 2:
            results.total_views = row.total_views;
            break;
          case 3:
            results.avg_views = Math.round(row.avg_views);
            break;
        }
      }
      
      completed++;
      if (completed === queries.length) {
        res.json({ success: true, data: results, message: '成功' });
      }
    });
  });
});

// 获取情感分布数据
app.get('/api/sentiment', (req, res) => {
  db.all('SELECT sentiment, COUNT(*) as count FROM posts GROUP BY sentiment', [], (err, rows) => {
    if (err) {
      res.status(500).json({ success: false, message: '查询失败' });
    } else {
      const sentimentData = {};
      rows.forEach(row => {
        sentimentData[row.sentiment] = row.count;
      });
      res.json({ success: true, data: sentimentData, message: '成功' });
    }
  });
});

// 获取时间趋势数据
app.get('/api/temporal', (req, res) => {
  db.all('SELECT strftime("%H:00", publish_time) as hour, COUNT(*) as count FROM posts GROUP BY hour ORDER BY hour', [], (err, rows) => {
    if (err) {
      res.status(500).json({ success: false, message: '查询失败' });
    } else {
      const temporalData = {};
      rows.forEach(row => {
        temporalData[row.hour] = row.count;
      });
      res.json({ success: true, data: temporalData, message: '成功' });
    }
  });
});

// 调用AI分析功能
app.post('/api/ai/analyze', (req, res) => {
  const { analysis_type, data } = req.body;
  
  // 模拟影刀AI Power API调用
  async function callYingDaoAIPower() {
    try {
      // 这里是模拟调用，实际项目中需要替换为真实的影刀AI Power API
      // const response = await fetch('https://api.yingdao.com/ai/power/analyze', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'Authorization': 'Bearer YOUR_API_KEY'
      //   },
      //   body: JSON.stringify({ analysis_type, data })
      // });
      // const result = await response.json();
      
      // 模拟AI分析结果
      let analysisResult = {};
      
      switch (analysis_type) {
        case 'sentiment':
          analysisResult = {
            positive: 33.3,
            neutral: 33.3,
            negative: 33.3,
            insights: '社区情感分布较为均衡，建议加强积极内容的引导。',
            ai_suggestion: '可以通过举办"成功案例征集"活动，鼓励用户分享使用影刀RPA的积极体验，提升社区整体情绪。'
          };
          break;
        case 'trend':
          analysisResult = {
            hot_topics: ['RPA报错', '元素捕获', '自动化办公'],
            insights: '社区热点集中在技术问题和报错解决，建议提供更多教程和解决方案。',
            ai_suggestion: '针对高频报错问题，建议开发自动化FAQ系统和视频教程，提高问题解决效率。'
          };
          break;
        case 'temporal':
          analysisResult = {
            peak_hours: ['10:00', '16:00'],
            insights: '上午10点和下午4点是社区活跃高峰，建议在这些时段发布重要内容。',
            ai_suggestion: '运营团队应在16:00前后增加值班人力，及时响应用户求助，提高用户满意度。'
          };
          break;
        case 'negative':
          analysisResult = {
            top_issues: ['运行时报错', 'UI/交互问题', '功能缺失/限制'],
            insights: '消极情绪主要集中在技术问题和功能限制上，需要重点关注。',
            ai_suggestion: '建议将"运行时报错"和"UI/交互问题"列为产品优化的首要任务，同时提供更多高级功能的使用指南。'
          };
          break;
        default:
          analysisResult = {
            message: '未知分析类型'
          };
      }
      
      // 存储分析结果
      db.run('INSERT INTO analysis_results (analysis_type, analysis_data) VALUES (?, ?)', 
        [analysis_type, JSON.stringify(analysisResult)], (err) => {
          if (err) {
            console.error('存储分析结果失败:', err);
          }
        });
      
      res.json({ success: true, data: analysisResult, message: '分析成功' });
    } catch (error) {
      console.error('调用AI分析失败:', error);
      res.status(500).json({ success: false, message: 'AI分析失败' });
    }
  }
  
  callYingDaoAIPower();
});

// 启动服务器
app.listen(port, () => {
  console.log(`服务器运行在 http://localhost:${port}`);
});

// 关闭数据库连接
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('数据库关闭失败:', err.message);
    } else {
      console.log('数据库连接已关闭');
    }
    process.exit(0);
  });
});
