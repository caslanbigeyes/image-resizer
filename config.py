"""
图片批量调整尺寸工具配置文件
"""

import os

class Config:
    # 基本配置
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'your-secret-key-here'
    
    # 文件上传配置
    MAX_CONTENT_LENGTH = 100 * 1024 * 1024  # 100MB
    UPLOAD_FOLDER = 'static/uploads'
    PROCESSED_FOLDER = 'static/processed'
    
    # 支持的文件格式
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'}
    
    # 图片处理配置
    MAX_IMAGE_SIZE = (5000, 5000)  # 最大输出尺寸
    DEFAULT_QUALITY = 95  # JPEG质量
    
    # 服务器配置
    HOST = '0.0.0.0'
    PORT = 3010
    DEBUG = False
    
    # 清理配置
    AUTO_CLEANUP_HOURS = 24  # 24小时后自动清理临时文件