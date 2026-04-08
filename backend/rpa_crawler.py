import sqlite3
import os
import time
import random
from datetime import datetime, timedelta

# 数据库连接
db_path = os.path.join('..', 'data', 'community_data.db')

# 模拟社区帖子数据
mock_posts = [
    {
        'title': '影刀RPA如何实现网页元素的自动点击？',
        'content': '我想实现一个自动点击网页按钮的功能，请问如何操作？',
        'author': '用户1',
        'publish_time': '2026-04-01 10:00:00',
        'views': 120,
        'sentiment': '中性',
        'category': '技术问题',
        'keywords': '网页元素,自动点击,操作'
    },
    {
        'title': '影刀RPA运行时报错怎么办？',
        'content': '我的影刀RPA脚本在运行时总是报错，提示"元素未找到"，请问如何解决？',
        'author': '用户2',
        'publish_time': '2026-04-01 11:30:00',
        'views': 250,
        'sentiment': '消极',
        'category': '报错问题',
        'keywords': '运行报错,元素未找到,解决方案'
    },
    {
        'title': '影刀RPA真的很强大！',
        'content': '用影刀RPA实现了自动化办公，效率提升了300%，太赞了！',
        'author': '用户3',
        'publish_time': '2026-04-01 14:00:00',
        'views': 80,
        'sentiment': '积极',
        'category': '经验分享',
        'keywords': '自动化办公,效率提升,经验分享'
    },
    {
        'title': '影刀RPA如何处理iframe嵌套的元素？',
        'content': '我在处理含有iframe的网页时，无法捕获到iframe内的元素，请问有什么解决方案？',
        'author': '用户4',
        'publish_time': '2026-04-01 15:00:00',
        'views': 180,
        'sentiment': '中性',
        'category': '技术问题',
        'keywords': 'iframe,元素捕获,嵌套'
    },
    {
        'title': '影刀RPA无法处理人机验证怎么办？',
        'content': '我在爬取某些网站时，遇到了人机验证，影刀RPA无法自动处理，请问有什么办法？',
        'author': '用户5',
        'publish_time': '2026-04-01 16:00:00',
        'views': 220,
        'sentiment': '消极',
        'category': '功能限制',
        'keywords': '人机验证,限制,解决方案'
    }
]

def get_db_connection():
    """获取数据库连接"""
    return sqlite3.connect(db_path)

def create_tables():
    """创建数据库表"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 创建帖子表
    cursor.execute('''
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
    )
    ''')
    
    # 创建分析结果表
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS analysis_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        analysis_type TEXT NOT NULL,
        analysis_data TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    ''')
    
    conn.commit()
    conn.close()

def insert_post(post):
    """插入帖子数据"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
    INSERT INTO posts (title, content, author, publish_time, views, sentiment, category, keywords)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        post['title'],
        post['content'],
        post['author'],
        post['publish_time'],
        post['views'],
        post['sentiment'],
        post['category'],
        post['keywords']
    ))
    
    conn.commit()
    conn.close()

def crawl_community_data():
    """爬取社区数据"""
    print("开始爬取影刀社区数据...")
    
    # 模拟爬取过程
    for i, post in enumerate(mock_posts):
        print(f"爬取第 {i+1} 条帖子: {post['title']}")
        # 插入数据
        insert_post(post)
        # 模拟爬取延迟
        time.sleep(1)
    
    print("爬取完成！")

def generate_more_data():
    """生成更多模拟数据"""
    base_posts = [
        {
            'title': '影刀RPA如何实现数据抓取？',
            'content': '我想从网页上抓取数据并存储到Excel，请问如何操作？',
            'category': '技术问题',
            'sentiment': '中性'
        },
        {
            'title': '影刀RPA运行时崩溃怎么办？',
            'content': '我的影刀RPA在运行大型脚本时经常崩溃，请问有什么解决方案？',
            'category': '报错问题',
            'sentiment': '消极'
        },
        {
            'title': '影刀RPA使用心得分享',
            'content': '使用影刀RPA半年了，分享一些使用心得和技巧...',
            'category': '经验分享',
            'sentiment': '积极'
        },
        {
            'title': '影刀RPA如何处理动态网页？',
            'content': '我在处理动态加载的网页时，元素总是找不到，请问有什么办法？',
            'category': '技术问题',
            'sentiment': '中性'
        },
        {
            'title': '影刀RPA功能建议',
            'content': '希望影刀RPA能够增加更多AI功能，比如智能识别和处理...',
            'category': '功能建议',
            'sentiment': '中性'
        }
    ]
    
    authors = ['用户6', '用户7', '用户8', '用户9', '用户10', '用户11', '用户12', '用户13', '用户14', '用户15']
    keywords_list = [
        '数据抓取,Excel,自动化',
        '运行崩溃,解决方案,内存',
        '使用心得,技巧,效率',
        '动态网页,元素定位,加载',
        '功能建议,AI,智能识别'
    ]
    
    # 生成30天的数据
    for day in range(30):
        publish_date = (datetime.now() - timedelta(days=day)).strftime('%Y-%m-%d')
        # 每天生成3-5条帖子
        post_count = random.randint(3, 5)
        for _ in range(post_count):
            base_post = random.choice(base_posts)
            post = {
                'title': base_post['title'],
                'content': base_post['content'],
                'author': random.choice(authors),
                'publish_time': f"{publish_date} {random.randint(0, 23):02d}:{random.randint(0, 59):02d}:00",
                'views': random.randint(50, 300),
                'sentiment': base_post['sentiment'],
                'category': base_post['category'],
                'keywords': random.choice(keywords_list)
            }
            insert_post(post)
    
    print("生成模拟数据完成！")

if __name__ == "__main__":
    # 创建表结构
    create_tables()
    # 爬取初始数据
    crawl_community_data()
    # 生成更多模拟数据
    generate_more_data()
    print("数据爬取和存储完成！")
