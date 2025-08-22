# 图片批量调整尺寸工具

这是一个支持批量上传图片并调整为自定义尺寸的Web应用。

## 功能特性

- 批量上传图片
- 自定义宽高调整
- 支持多种图片格式（JPG, PNG, GIF, BMP）
- 批量导出处理后的图片
- 实时预览功能
- 响应式设计

## 技术栈

- 前端：HTML5, CSS3, JavaScript
- 后端：Python Flask
- 图片处理：Pillow (PIL)

## 安装和运行

1. 安装依赖：
```bash
pip install flask pillow flask-cors
```

2. 运行后端服务：
```bash
python app.py
```

3. 打开浏览器访问：http://localhost:5000

## 使用说明

1. 选择要处理的图片文件（支持多选）
2. 设置目标宽度和高度
3. 选择缩放模式（保持比例/强制拉伸）
4. 点击"开始处理"
5. 处理完成后可以预览并批量下载

## 项目结构

```
image-resizer/
├── app.py              # Flask后端主文件
├── static/
│   ├── css/
│   │   └── style.css   # 样式文件
│   ├── js/
│   │   └── main.js     # 前端JavaScript
│   └── uploads/        # 上传文件目录
├── templates/
│   └── index.html      # 主页面模板
└── README.md           # 项目说明
```