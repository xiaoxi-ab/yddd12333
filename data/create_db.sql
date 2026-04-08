-- 创建数据库表结构

-- 帖子表
CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT,
    author TEXT,
    publish_time DATETIME,
    views INTEGER DEFAULT 0,
    sentiment TEXT,
    category TEXT,
    keywords TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 分析结果表
CREATE TABLE IF NOT EXISTS analysis_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    analysis_type TEXT NOT NULL,
    analysis_data TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_posts_publish_time ON posts(publish_time);
CREATE INDEX IF NOT EXISTS idx_posts_sentiment ON posts(sentiment);
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category);

-- 插入示例数据
INSERT INTO posts (title, content, author, publish_time, views, sentiment, category, keywords) VALUES
('影刀RPA如何实现网页元素的自动点击？', '我想实现一个自动点击网页按钮的功能，请问如何操作？', '用户1', '2026-04-01 10:00:00', 120, '中性', '技术问题', '网页元素,自动点击,操作'),
('影刀RPA运行时报错怎么办？', '我的影刀RPA脚本在运行时总是报错，提示"元素未找到"，请问如何解决？', '用户2', '2026-04-01 11:30:00', 250, '消极', '报错问题', '运行报错,元素未找到,解决方案'),
('影刀RPA真的很强大！', '用影刀RPA实现了自动化办公，效率提升了300%，太赞了！', '用户3', '2026-04-01 14:00:00', 80, '积极', '经验分享', '自动化办公,效率提升,经验分享');

-- 插入示例分析结果
INSERT INTO analysis_results (analysis_type, analysis_data) VALUES
('sentiment_analysis', '{"积极": 33.3, "中性": 33.3, "消极": 33.3}'),
('temporal_analysis', '{"10:00": 1, "11:30": 1, "14:00": 1}'),
('category_analysis', '{"技术问题": 1, "报错问题": 1, "经验分享": 1}');
