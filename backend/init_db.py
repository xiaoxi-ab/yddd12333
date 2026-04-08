import sqlite3
import os

# 数据库文件路径
db_path = os.path.join('..', 'data', 'community_data.db')
# SQL文件路径
sql_path = os.path.join('..', 'data', 'create_db.sql')

def init_database():
    """初始化数据库"""
    try:
        # 连接数据库
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # 读取SQL文件
        with open(sql_path, 'r', encoding='utf-8') as f:
            sql_script = f.read()
        
        # 执行SQL脚本
        cursor.executescript(sql_script)
        
        # 提交事务
        conn.commit()
        
        # 关闭连接
        cursor.close()
        conn.close()
        
        print("数据库初始化成功！")
    except Exception as e:
        print(f"数据库初始化失败：{e}")

if __name__ == "__main__":
    init_database()
